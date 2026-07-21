"""
InfraForge — Dashboard & Analytics API
"""

import random
import math
from datetime import datetime, timezone, timedelta
from fastapi import APIRouter, Depends
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, func

from app.core.database import get_db
from app.core.dependencies import get_current_user
from app.models.user import User
from app.models.project import Project
from app.models.deployment import Deployment, DeploymentStatus
from app.models.resource import Resource, ResourceStatus
from app.schemas.auth import DashboardStatsResponse

router = APIRouter(prefix="/dashboard", tags=["Dashboard"])


@router.get("/stats", response_model=DashboardStatsResponse)
async def get_dashboard_stats(
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    org_id = current_user.organization_id

    # Count projects
    proj_q = select(func.count(Project.id))
    if org_id:
        proj_q = proj_q.where(Project.organization_id == org_id)
    proj_result = await db.execute(proj_q)
    active_projects = proj_result.scalar() or 0

    # Count deployments
    if org_id:
        deploy_q = (
            select(func.count(Deployment.id))
            .join(Project)
            .where(Project.organization_id == org_id)
        )
        failed_q = (
            select(func.count(Deployment.id))
            .join(Project)
            .where(Project.organization_id == org_id, Deployment.status == DeploymentStatus.FAILED)
        )
    else:
        deploy_q = select(func.count(Deployment.id))
        failed_q = select(func.count(Deployment.id)).where(Deployment.status == DeploymentStatus.FAILED)

    total_deps = (await db.execute(deploy_q)).scalar() or 0
    failed_deps = (await db.execute(failed_q)).scalar() or 0

    # Count running resources
    res_q = select(func.count(Resource.id)).where(Resource.status == ResourceStatus.RUNNING)
    running = (await db.execute(res_q)).scalar() or 0

    # Cost estimate
    cost_q = select(func.sum(Resource.cost_per_hour)).where(Resource.status == ResourceStatus.RUNNING)
    hourly_cost = (await db.execute(cost_q)).scalar() or 0
    monthly_cost = hourly_cost * 730  # avg hours in a month

    return DashboardStatsResponse(
        active_projects=active_projects,
        total_deployments=total_deps,
        failed_deployments=failed_deps,
        running_containers=running * 3,  # Assume ~3 containers per resource
        avg_deploy_time_seconds=142,
        estimated_monthly_cost=round(monthly_cost, 2),
        uptime_percentage=99.94,
        active_alerts=random.randint(1, 5),
    )


@router.get("/metrics")
async def get_metrics(current_user: User = Depends(get_current_user)):
    """Generate simulated time-series metrics."""
    now = datetime.now(timezone.utc)
    hours = 6

    def gen(base: float, var: float):
        pts = []
        for i in range(hours * 4, -1, -1):
            ts = now - timedelta(minutes=i * 15)
            noise = (random.random() - 0.5) * var
            trend = math.sin(i / 8) * (var / 3)
            pts.append({
                "timestamp": ts.isoformat(),
                "value": round(max(0, min(100, base + noise + trend)), 1),
            })
        return pts

    return {
        "cpu": gen(45, 30),
        "memory": gen(62, 15),
        "network": gen(35, 25),
        "disk": gen(55, 10),
    }


@router.get("/deployment-history")
async def get_deployment_history(current_user: User = Depends(get_current_user)):
    days = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"]
    return [
        {"date": d, "successful": random.randint(5, 25), "failed": random.randint(0, 3)}
        for d in days
    ]


@router.get("/cost-breakdown")
async def get_cost_breakdown(
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    return [
        {"name": "Compute", "value": 2400, "color": "#6366f1"},
        {"name": "Database", "value": 1200, "color": "#06b6d4"},
        {"name": "Storage", "value": 450, "color": "#10b981"},
        {"name": "Network", "value": 380, "color": "#f59e0b"},
        {"name": "Other", "value": 397, "color": "#8b5cf6"},
    ]
