"""
InfraForge — Auth Pydantic Schemas
"""

from pydantic import BaseModel, EmailStr, Field
from datetime import datetime


class RegisterRequest(BaseModel):
    email: EmailStr
    password: str = Field(min_length=8, max_length=128)
    full_name: str = Field(min_length=1, max_length=255)
    organization_name: str | None = Field(default=None, max_length=255)


class LoginRequest(BaseModel):
    email: EmailStr
    password: str


class TokenResponse(BaseModel):
    access_token: str
    refresh_token: str
    token_type: str = "bearer"
    expires_in: int


class RefreshRequest(BaseModel):
    refresh_token: str


class UserResponse(BaseModel):
    id: str
    email: str
    full_name: str
    role: str
    organization_id: str | None
    avatar_url: str | None
    is_active: bool
    created_at: datetime

    model_config = {"from_attributes": True}


class OrganizationResponse(BaseModel):
    id: str
    name: str
    slug: str
    plan: str
    max_projects: int
    max_members: int
    created_at: datetime

    model_config = {"from_attributes": True}


class ProjectCreate(BaseModel):
    name: str = Field(min_length=1, max_length=255)
    description: str | None = None
    cloud_provider: str = "aws"
    environment: str = "development"
    github_repo_url: str | None = None


class ProjectResponse(BaseModel):
    id: str
    name: str
    description: str | None
    cloud_provider: str
    environment: str
    status: str
    organization_id: str
    github_repo_url: str | None
    resource_count: int
    deployment_count: int
    last_deployed_at: datetime | None
    created_at: datetime

    model_config = {"from_attributes": True}


class ResourceCreate(BaseModel):
    name: str = Field(min_length=1, max_length=255)
    type: str
    provider: str = "aws"
    region: str = "us-east-1"
    specs: dict = {}


class ResourceResponse(BaseModel):
    id: str
    name: str
    type: str
    status: str
    provider: str
    region: str
    specs: dict
    cost_per_hour: float
    terraform_config: str | None
    project_id: str
    created_at: datetime

    model_config = {"from_attributes": True}


class DeploymentCreate(BaseModel):
    version: str
    commit_hash: str
    commit_message: str | None = None
    strategy: str = "rolling"


class DeploymentResponse(BaseModel):
    id: str
    version: str
    commit_hash: str
    commit_message: str | None
    author: str
    status: str
    strategy: str
    project_id: str
    duration_seconds: int | None
    pipeline_stages: dict | None
    rollback_from_id: str | None
    started_at: datetime
    completed_at: datetime | None

    model_config = {"from_attributes": True}


class SecretCreate(BaseModel):
    key: str = Field(min_length=1, max_length=255)
    value: str = Field(min_length=1)
    description: str | None = None


class SecretResponse(BaseModel):
    id: str
    key: str
    description: str | None
    version: int
    project_id: str
    created_by: str
    created_at: datetime

    model_config = {"from_attributes": True}


class DashboardStatsResponse(BaseModel):
    active_projects: int
    total_deployments: int
    failed_deployments: int
    running_containers: int
    avg_deploy_time_seconds: float
    estimated_monthly_cost: float
    uptime_percentage: float
    active_alerts: int
