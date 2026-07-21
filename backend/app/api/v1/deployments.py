"""
InfraForge — Deployments API with Pipeline Simulation
"""

import asyncio
import random
from datetime import datetime, timezone
from fastapi import APIRouter, Depends, HTTPException, status, BackgroundTasks
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, func

from app.core.database import get_db, AsyncSessionLocal
from app.core.dependencies import get_current_user
from app.models.user import User
from app.models.deployment import Deployment, DeploymentStatus, DeploymentStrategy
from app.models.project import Project
from app.schemas.auth import DeploymentCreate, DeploymentResponse

router = APIRouter(prefix="/projects/{project_id}/deployments", tags=["Deployments"])

PIPELINE_STAGES = ["cloning", "building", "testing", "pushing", "deploying", "health_check"]


async def _simulate_deployment(deployment_id: str):
    """Background task that simulates a deployment pipeline."""
    async with AsyncSessionLocal() as db:
        result = await db.execute(select(Deployment).where(Deployment.id == deployment_id))
        deployment = result.scalar_one_or_none()
        if not deployment:
            return

        stages_result = {}
        for stage in PIPELINE_STAGES:
            deployment.status = DeploymentStatus(stage)
            stages_result[stage] = {"status": "running", "started_at": datetime.now(timezone.utc).isoformat()}
            deployment.pipeline_stages = stages_result
            await db.commit()

            # Simulate work (1-3 seconds per stage)
            await asyncio.sleep(random.uniform(1, 3))

            # 5% chance of failure during building or testing
            if stage in ("building", "testing") and random.random() < 0.05:
                stages_result[stage]["status"] = "failed"
                deployment.status = DeploymentStatus.FAILED
                deployment.completed_at = datetime.now(timezone.utc)
                deployment.pipeline_stages = stages_result
                await db.commit()
                return

            stages_result[stage]["status"] = "completed"
            stages_result[stage]["completed_at"] = datetime.now(timezone.utc).isoformat()

        # Deployment successful
        deployment.status = DeploymentStatus.LIVE
        deployment.completed_at = datetime.now(timezone.utc)
        deployment.duration_seconds = int(
            (deployment.completed_at - deployment.started_at).total_seconds()
        )
        deployment.pipeline_stages = stages_result
        await db.commit()


@router.get("/", response_model=list[DeploymentResponse])
async def list_deployments(
    project_id: str,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    result = await db.execute(
        select(Deployment)
        .where(Deployment.project_id == project_id)
        .order_by(Deployment.created_at.desc())
        .limit(50)
    )
    return result.scalars().all()


@router.post("/", response_model=DeploymentResponse, status_code=status.HTTP_201_CREATED)
async def create_deployment(
    project_id: str,
    data: DeploymentCreate,
    background_tasks: BackgroundTasks,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    proj = await db.execute(select(Project).where(Project.id == project_id))
    project = proj.scalar_one_or_none()
    if not project:
        raise HTTPException(status_code=404, detail="Project not found")

    deployment = Deployment(
        version=data.version,
        commit_hash=data.commit_hash,
        commit_message=data.commit_message,
        author=current_user.full_name,
        strategy=DeploymentStrategy(data.strategy),
        project_id=project_id,
        status=DeploymentStatus.QUEUED,
        pipeline_stages={},
    )
    db.add(deployment)
    project.deployment_count += 1
    await db.flush()
    await db.commit()
    await db.refresh(deployment)

    # Start deployment pipeline in background
    background_tasks.add_task(_simulate_deployment, deployment.id)

    return deployment


@router.post("/{deployment_id}/rollback", response_model=DeploymentResponse)
async def rollback_deployment(
    project_id: str,
    deployment_id: str,
    background_tasks: BackgroundTasks,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    result = await db.execute(select(Deployment).where(Deployment.id == deployment_id))
    original = result.scalar_one_or_none()
    if not original:
        raise HTTPException(status_code=404, detail="Deployment not found")

    rollback = Deployment(
        version=f"{original.version}-rollback",
        commit_hash=original.commit_hash,
        commit_message=f"Rollback from {original.version}",
        author=current_user.full_name,
        strategy=original.strategy,
        project_id=project_id,
        rollback_from_id=deployment_id,
        status=DeploymentStatus.QUEUED,
        pipeline_stages={},
    )
    db.add(rollback)
    await db.flush()
    await db.commit()
    await db.refresh(rollback)

    background_tasks.add_task(_simulate_deployment, rollback.id)
    return rollback


@router.get("/{deployment_id}", response_model=DeploymentResponse)
async def get_deployment(
    project_id: str,
    deployment_id: str,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    result = await db.execute(select(Deployment).where(Deployment.id == deployment_id))
    deployment = result.scalar_one_or_none()
    if not deployment:
        raise HTTPException(status_code=404, detail="Deployment not found")
    return deployment
