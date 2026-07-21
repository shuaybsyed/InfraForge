"""
InfraForge — Infrastructure Resource Model
"""

import uuid
from datetime import datetime
from sqlalchemy import String, DateTime, Float, Text, ForeignKey, Enum as SQLEnum, JSON
from sqlalchemy.orm import Mapped, mapped_column, relationship
from sqlalchemy.sql import func
import enum

from app.core.database import Base


class ResourceType(str, enum.Enum):
    VM = "vm"
    KUBERNETES = "kubernetes"
    DATABASE = "database"
    REDIS = "redis"
    STORAGE = "storage"
    NETWORK = "network"
    SECURITY_GROUP = "security_group"
    LOAD_BALANCER = "load_balancer"


class ResourceStatus(str, enum.Enum):
    PENDING = "pending"
    PROVISIONING = "provisioning"
    RUNNING = "running"
    STOPPED = "stopped"
    FAILED = "failed"
    DESTROYING = "destroying"


class Resource(Base):
    __tablename__ = "resources"

    id: Mapped[str] = mapped_column(
        String(36), primary_key=True, default=lambda: str(uuid.uuid4())
    )
    name: Mapped[str] = mapped_column(String(255), nullable=False)
    type: Mapped[ResourceType] = mapped_column(SQLEnum(ResourceType), nullable=False)
    status: Mapped[ResourceStatus] = mapped_column(
        SQLEnum(ResourceStatus), default=ResourceStatus.PENDING, nullable=False
    )
    provider: Mapped[str] = mapped_column(String(10), nullable=False)
    region: Mapped[str] = mapped_column(String(50), nullable=False)
    specs: Mapped[dict] = mapped_column(JSON, default=dict)
    cost_per_hour: Mapped[float] = mapped_column(Float, default=0.0)
    terraform_config: Mapped[str | None] = mapped_column(Text, nullable=True)
    project_id: Mapped[str] = mapped_column(
        String(36), ForeignKey("projects.id"), nullable=False
    )
    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), server_default=func.now()
    )
    updated_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), server_default=func.now(), onupdate=func.now()
    )

    project = relationship("Project", back_populates="resources")
