"""
InfraForge — Project Model

Projects are the main organizational unit within InfraForge.
Each project belongs to an organization and contains infrastructure,
deployments, and configuration.
"""

import uuid
from datetime import datetime
from sqlalchemy import String, DateTime, Integer, Text, ForeignKey, Enum as SQLEnum
from sqlalchemy.orm import Mapped, mapped_column, relationship
from sqlalchemy.sql import func
import enum

from app.core.database import Base


class CloudProvider(str, enum.Enum):
    AWS = "aws"
    AZURE = "azure"
    GCP = "gcp"


class EnvironmentType(str, enum.Enum):
    DEVELOPMENT = "development"
    STAGING = "staging"
    PRODUCTION = "production"


class ProjectStatus(str, enum.Enum):
    ACTIVE = "active"
    ARCHIVED = "archived"
    PROVISIONING = "provisioning"


class Project(Base):
    __tablename__ = "projects"

    id: Mapped[str] = mapped_column(
        String(36), primary_key=True, default=lambda: str(uuid.uuid4())
    )
    name: Mapped[str] = mapped_column(String(255), nullable=False)
    description: Mapped[str | None] = mapped_column(Text, nullable=True)
    cloud_provider: Mapped[CloudProvider] = mapped_column(
        SQLEnum(CloudProvider), default=CloudProvider.AWS, nullable=False
    )
    environment: Mapped[EnvironmentType] = mapped_column(
        SQLEnum(EnvironmentType), default=EnvironmentType.DEVELOPMENT, nullable=False
    )
    status: Mapped[ProjectStatus] = mapped_column(
        SQLEnum(ProjectStatus), default=ProjectStatus.ACTIVE, nullable=False
    )
    organization_id: Mapped[str] = mapped_column(
        String(36), ForeignKey("organizations.id"), nullable=False
    )
    github_repo_url: Mapped[str | None] = mapped_column(String(500), nullable=True)
    resource_count: Mapped[int] = mapped_column(Integer, default=0)
    deployment_count: Mapped[int] = mapped_column(Integer, default=0)
    last_deployed_at: Mapped[datetime | None] = mapped_column(
        DateTime(timezone=True), nullable=True
    )
    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), server_default=func.now()
    )
    updated_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), server_default=func.now(), onupdate=func.now()
    )

    # Relationships
    organization = relationship("Organization", back_populates="projects")
    resources = relationship("Resource", back_populates="project", cascade="all, delete-orphan")
    deployments = relationship("Deployment", back_populates="project", cascade="all, delete-orphan")
    secrets = relationship("Secret", back_populates="project", cascade="all, delete-orphan")
