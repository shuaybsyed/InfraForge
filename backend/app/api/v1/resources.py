"""
InfraForge — Infrastructure Resources API with Terraform Generation
"""

import json
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select

from app.core.database import get_db
from app.core.dependencies import get_current_user
from app.models.user import User
from app.models.resource import Resource, ResourceType, ResourceStatus
from app.models.project import Project
from app.schemas.auth import ResourceCreate, ResourceResponse

router = APIRouter(prefix="/projects/{project_id}/resources", tags=["Resources"])

# Cost estimates per resource type per provider ($/hr)
COST_MAP = {
    "vm": {"aws": 0.10, "azure": 0.11, "gcp": 0.10},
    "kubernetes": {"aws": 0.80, "azure": 0.75, "gcp": 0.72},
    "database": {"aws": 0.35, "azure": 0.38, "gcp": 0.33},
    "redis": {"aws": 0.15, "azure": 0.16, "gcp": 0.14},
    "storage": {"aws": 0.02, "azure": 0.02, "gcp": 0.02},
    "load_balancer": {"aws": 0.025, "azure": 0.03, "gcp": 0.025},
    "network": {"aws": 0.01, "azure": 0.01, "gcp": 0.01},
    "security_group": {"aws": 0.0, "azure": 0.0, "gcp": 0.0},
}


def _generate_terraform(resource_type: str, name: str, provider: str, region: str, specs: dict) -> str:
    """Generate realistic Terraform HCL configuration."""
    if provider == "aws":
        if resource_type == "vm":
            return f'''resource "aws_instance" "{name}" {{
  ami           = "ami-0c55b159cbfafe1f0"
  instance_type = "{specs.get('instance_type', 't3.medium')}"
  
  tags = {{
    Name        = "{name}"
    Environment = "production"
    ManagedBy   = "infraforge"
  }}
}}'''
        elif resource_type == "kubernetes":
            return f'''resource "aws_eks_cluster" "{name}" {{
  name     = "{name}"
  role_arn = aws_iam_role.eks.arn

  vpc_config {{
    subnet_ids = var.subnet_ids
  }}
}}

resource "aws_eks_node_group" "{name}_nodes" {{
  cluster_name    = aws_eks_cluster.{name}.name
  node_group_name = "{name}-nodes"
  node_role_arn   = aws_iam_role.node.arn
  subnet_ids      = var.subnet_ids

  scaling_config {{
    desired_size = {specs.get('nodes', 3)}
    max_size     = {specs.get('max_nodes', 10)}
    min_size     = 1
  }}

  instance_types = ["{specs.get('instance_type', 't3.medium')}"]
}}'''
        elif resource_type == "database":
            return f'''resource "aws_db_instance" "{name}" {{
  identifier     = "{name}"
  engine         = "{specs.get('engine', 'postgres')}"
  engine_version = "{specs.get('version', '16')}"
  instance_class = "{specs.get('instance_class', 'db.t3.medium')}"
  allocated_storage = {specs.get('storage_gb', 100)}

  db_name  = "{name.replace('-', '_')}"
  username = var.db_username
  password = var.db_password

  skip_final_snapshot = false
  multi_az            = true

  tags = {{
    Name      = "{name}"
    ManagedBy = "infraforge"
  }}
}}'''
        elif resource_type == "redis":
            return f'''resource "aws_elasticache_cluster" "{name}" {{
  cluster_id           = "{name}"
  engine               = "redis"
  node_type            = "{specs.get('node_type', 'cache.t3.medium')}"
  num_cache_nodes      = {specs.get('num_nodes', 1)}
  port                 = 6379
}}'''
        elif resource_type == "load_balancer":
            return f'''resource "aws_lb" "{name}" {{
  name               = "{name}"
  internal           = false
  load_balancer_type = "application"
  subnets            = var.subnet_ids

  tags = {{
    Name      = "{name}"
    ManagedBy = "infraforge"
  }}
}}'''
    elif provider == "gcp":
        if resource_type == "vm":
            return f'''resource "google_compute_instance" "{name}" {{
  name         = "{name}"
  machine_type = "{specs.get('machine_type', 'e2-medium')}"
  zone         = "{region}-a"

  boot_disk {{
    initialize_params {{
      image = "debian-cloud/debian-12"
    }}
  }}

  network_interface {{
    network = "default"
    access_config {{}}
  }}
}}'''
        elif resource_type == "kubernetes":
            return f'''resource "google_container_cluster" "{name}" {{
  name     = "{name}"
  location = "{region}"

  initial_node_count = {specs.get('nodes', 3)}

  node_config {{
    machine_type = "{specs.get('machine_type', 'e2-medium')}"
  }}
}}'''
    
    # Default fallback
    return f'''# Terraform configuration for {resource_type}
# Provider: {provider}
# Region: {region}
# Specs: {json.dumps(specs, indent=2)}

resource "{provider}_{resource_type}" "{name}" {{
  name   = "{name}"
  region = "{region}"
}}'''


@router.get("/", response_model=list[ResourceResponse])
async def list_resources(
    project_id: str,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    result = await db.execute(
        select(Resource).where(Resource.project_id == project_id).order_by(Resource.created_at.desc())
    )
    return result.scalars().all()


@router.post("/", response_model=ResourceResponse, status_code=status.HTTP_201_CREATED)
async def create_resource(
    project_id: str,
    data: ResourceCreate,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    # Verify project exists
    proj = await db.execute(select(Project).where(Project.id == project_id))
    if not proj.scalar_one_or_none():
        raise HTTPException(status_code=404, detail="Project not found")

    cost = COST_MAP.get(data.type, {}).get(data.provider, 0.05)
    terraform = _generate_terraform(data.type, data.name, data.provider, data.region, data.specs)

    resource = Resource(
        name=data.name,
        type=ResourceType(data.type),
        status=ResourceStatus.PROVISIONING,
        provider=data.provider,
        region=data.region,
        specs=data.specs,
        cost_per_hour=cost,
        terraform_config=terraform,
        project_id=project_id,
    )
    db.add(resource)
    await db.flush()
    await db.commit()
    await db.refresh(resource)
    return resource


@router.get("/{resource_id}/terraform")
async def get_terraform(
    project_id: str,
    resource_id: str,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    result = await db.execute(select(Resource).where(Resource.id == resource_id))
    resource = result.scalar_one_or_none()
    if not resource:
        raise HTTPException(status_code=404, detail="Resource not found")
    return {"terraform_config": resource.terraform_config, "resource_name": resource.name}


@router.patch("/{resource_id}/status")
async def update_resource_status(
    project_id: str,
    resource_id: str,
    new_status: str,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    result = await db.execute(select(Resource).where(Resource.id == resource_id))
    resource = result.scalar_one_or_none()
    if not resource:
        raise HTTPException(status_code=404, detail="Resource not found")
    resource.status = ResourceStatus(new_status)
    await db.commit()
    return {"status": "updated", "new_status": new_status}
