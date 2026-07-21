"""
InfraForge — Deployment Model
"""

import uuid
from datetime import datetime
from sqlalchemy import String, DateTime, Integer, Text, ForeignKey, Enum as SQLEnum, JSON
from sqlalchemy.orm import Mapped, mapped_column, relationship
from sqlalchemy.sql import func
import enum

from app.core.database import Base


class DeploymentStatus(str, enum.Enum):
    QUEUED = "queued"
    CLONING = "cloning"
    BUILDING = "building"
    TESTING = "testing"
    PUSHING = "pushing"
    DEPLOYING = "deploying"
    HEALTH_CHECK = "health_check"
    LIVE = "live"
    FAILED = "failed"
    ROLLED_BACK = "rolled_back"


class DeploymentStrategy(str, enum.Enum):
    ROLLING = "rolling"
    BLUE_GREEN = "blue_green"
    CANARY = "canary"


class Deployment(Base):
    __tablename__ = "deployments"

    id: Mapped[str] = mapped_column(
        String(36), primary_key=True, default=lambda: str(uuid.uuid4())
    )
    version: Mapped[str] = mapped_column(String(50), nullable=False)
    commit_hash: Mapped[str] = mapped_column(String(40), nullable=False)
    commit_message: Mapped[str | None] = mapped_column(String(500), nullable=True)
    author: Mapped[str] = mapped_column(String(255), nullable=False)
    status: Mapped[DeploymentStatus] = mapped_column(
        SQLEnum(DeploymentStatus), default=DeploymentStatus.QUEUED, nullable=False
    )
    strategy: Mapped[DeploymentStrategy] = mapped_column(
        SQLEnum(DeploymentStrategy), default=DeploymentStrategy.ROLLING, nullable=False
    )
    project_id: Mapped[str] = mapped_column(
        String(36), ForeignKey("projects.id"), nullable=False
    )
    duration_seconds: Mapped[int | None] = mapped_column(Integer, nullable=True)
    logs: Mapped[dict | None] = mapped_column(JSON, nullable=True)
    pipeline_stages: Mapped[dict | None] = mapped_column(JSON, nullable=True)
    rollback_from_id: Mapped[str | None] = mapped_column(String(36), nullable=True)
    started_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), server_default=func.now()
    )
    completed_at: Mapped[datetime | None] = mapped_column(
        DateTime(timezone=True), nullable=True
    )
    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), server_default=func.now()
    )

    project = relationship("Project", back_populates="deployments")
