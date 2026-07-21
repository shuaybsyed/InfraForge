"""
InfraForge — API v1 Router — All endpoints registered
"""

from fastapi import APIRouter
from app.api.v1.health import router as health_router
from app.api.v1.auth import router as auth_router
from app.api.v1.organizations import router as organizations_router
from app.api.v1.projects import router as projects_router
from app.api.v1.resources import router as resources_router
from app.api.v1.deployments import router as deployments_router
from app.api.v1.secrets import router as secrets_router
from app.api.v1.dashboard import router as dashboard_router

api_router = APIRouter(prefix="/api/v1")

api_router.include_router(health_router)
api_router.include_router(auth_router)
api_router.include_router(organizations_router)
api_router.include_router(projects_router)
api_router.include_router(resources_router)
api_router.include_router(deployments_router)
api_router.include_router(secrets_router)
api_router.include_router(dashboard_router)
