"""
InfraForge — Health Check Endpoints

WHY HEALTH CHECKS EXIST:
In production, your application runs behind load balancers, container
orchestrators (Kubernetes), and monitoring systems. These systems need to
know if your application is:
  1. ALIVE (liveness) — Is the process running?
  2. READY (readiness) — Can it handle requests right now?
  3. HEALTHY (deep check) — Are all dependencies (DB, Redis) working?

HOW KUBERNETES USES THESE:
  - Liveness probe:  If it fails, K8s RESTARTS the pod
  - Readiness probe: If it fails, K8s STOPS sending traffic to the pod
  - Startup probe:   Gives the app time to initialize before checking

REAL-WORLD EXAMPLE:
  Your app starts, but the database connection pool isn't ready yet.
  - Liveness returns 200 (process is running)
  - Readiness returns 503 (not ready to serve requests)
  - Kubernetes holds traffic until readiness returns 200

INTERVIEW QUESTION:
  Q: "What's the difference between a liveness and readiness probe?"
  A: "A liveness probe checks if the application process is alive. If it fails,
     the container is restarted. A readiness probe checks if the application can
     handle traffic. If it fails, the pod is temporarily removed from the service
     load balancer but NOT restarted. This prevents sending requests to a pod
     that's still initializing or temporarily overloaded."
"""

from fastapi import APIRouter, Depends
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import text
import redis.asyncio as redis

from app.core.database import get_db
from app.core.redis import get_redis
from app.core.config import get_settings

router = APIRouter(prefix="/health", tags=["Health"])
settings = get_settings()


@router.get("/live")
async def liveness():
    """
    Liveness probe — Is the application process running?
    
    This is the simplest check. If this endpoint responds,
    the process is alive. No dependency checks needed.
    """
    return {
        "status": "alive",
        "service": settings.APP_NAME,
        "version": settings.APP_VERSION,
    }


@router.get("/ready")
async def readiness(
    db: AsyncSession = Depends(get_db),
    redis_client: redis.Redis = Depends(get_redis),
):
    """
    Readiness probe — Can the application handle requests?
    
    This checks all critical dependencies:
    - PostgreSQL: Can we execute a query?
    - Redis: Can we ping the server?
    
    If any dependency is down, we return 503 (Service Unavailable).
    The load balancer will stop routing traffic to this instance.
    """
    checks = {
        "postgresql": False,
        "redis": False,
    }
    all_healthy = True

    # Check PostgreSQL
    try:
        result = await db.execute(text("SELECT 1"))
        checks["postgresql"] = result.scalar() == 1
    except Exception as e:
        checks["postgresql"] = False
        checks["postgresql_error"] = str(e)
        all_healthy = False

    # Check Redis
    try:
        pong = await redis_client.ping()
        checks["redis"] = pong is True
    except Exception as e:
        checks["redis"] = False
        checks["redis_error"] = str(e)
        all_healthy = False

    status_code = 200 if all_healthy else 503
    return {
        "status": "ready" if all_healthy else "degraded",
        "checks": checks,
        "environment": settings.ENVIRONMENT,
    }


@router.get("/")
async def health_overview():
    """
    Simple health overview — used for quick status checks.
    Does not check dependencies (use /ready for that).
    """
    return {
        "status": "healthy",
        "service": settings.APP_NAME,
        "version": settings.APP_VERSION,
        "environment": settings.ENVIRONMENT,
    }
