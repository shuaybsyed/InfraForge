"""
InfraForge — FastAPI Application Entry Point

WHY FASTAPI?
FastAPI was chosen over Flask/Django for InfraForge because:
  1. ASYNC NATIVE — Built on Starlette for async/await support (critical for I/O-bound ops)
  2. AUTO-DOCUMENTATION — Generates OpenAPI/Swagger docs automatically
  3. TYPE SAFETY — Pydantic integration validates request/response data
  4. PERFORMANCE — One of the fastest Python web frameworks (benchmarks near Go/Node.js)
  5. MODERN — Uses Python 3.10+ features (type hints, async generators)

ALTERNATIVE CHOICES:
  - Django REST Framework: More mature, built-in admin, ORM. Better for content-heavy apps.
  - Flask: Minimal, flexible, huge ecosystem. But no async, no built-in validation.
  - Express.js (Node): JavaScript ecosystem, great async. But we chose Python for data/ML synergy.

THE LIFESPAN PATTERN:
  The @asynccontextmanager lifespan replaces the deprecated @app.on_event("startup")
  and @app.on_event("shutdown") pattern. It's cleaner because:
  - Setup (before yield) and teardown (after yield) are in one place
  - Resources created during setup can be shared with teardown
  - It works with Python's context manager protocol

INTERVIEW QUESTION:
  Q: "How would you structure a large FastAPI application?"
  A: "I'd use a layered architecture with API routes (controllers), services
     (business logic), and repositories (data access). Routes are organized
     into versioned routers. Configuration is centralized. Dependencies are
     injected via FastAPI's Depends() system. This follows SOLID principles
     — each layer has a single responsibility and depends on abstractions."
"""

from contextlib import asynccontextmanager
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
import logging
import time

from app.core.config import get_settings
from app.core.redis import close_redis
from app.api.v1.router import api_router

# ── Configure logging ────────────────────────────────────────────────
logging.basicConfig(
    level=logging.INFO,
    format="%(asctime)s | %(levelname)-8s | %(name)s | %(message)s",
    datefmt="%Y-%m-%d %H:%M:%S",
)
logger = logging.getLogger("infraforge")

settings = get_settings()


# ── Application Lifespan ─────────────────────────────────────────────
@asynccontextmanager
async def lifespan(app: FastAPI):
    """
    Application lifespan manager.
    
    Code BEFORE yield runs on startup:
      - Initialize database connections
      - Warm up caches
      - Log startup info
    
    Code AFTER yield runs on shutdown:
      - Close database connections
      - Close Redis connections
      - Flush logs
    """
    # ── Startup ──────────────────────────────────────────────────
    logger.info("=" * 60)
    logger.info(f"  🚀 {settings.APP_NAME} v{settings.APP_VERSION}")
    logger.info(f"  📍 Environment: {settings.ENVIRONMENT}")
    logger.info(f"  🔧 Debug: {settings.DEBUG}")
    logger.info("=" * 60)

    # Initialize database tables
    from app.core.init_db import init_db, seed_data
    try:
        await init_db()
        await seed_data()
        logger.info("Database initialized and seeded.")
    except Exception as e:
        logger.warning(f"Database init skipped: {e}")

    yield  # Application is running and serving requests

    # ── Shutdown ─────────────────────────────────────────────────
    logger.info("Shutting down InfraForge...")
    await close_redis()
    logger.info("Redis connections closed.")
    logger.info("InfraForge shutdown complete.")


# ── Create FastAPI Application ────────────────────────────────────────
app = FastAPI(
    title=settings.APP_NAME,
    description=settings.APP_DESCRIPTION,
    version=settings.APP_VERSION,
    lifespan=lifespan,
    docs_url="/docs",        # Swagger UI
    redoc_url="/redoc",      # ReDoc alternative docs
    openapi_url="/openapi.json",
)


# ── CORS Middleware ──────────────────────────────────────────────────
"""
CORS (Cross-Origin Resource Sharing) explained:

When your frontend (localhost:5173) makes an API request to your backend
(localhost:8000), the browser blocks it by default — they're different
"origins." CORS headers tell the browser "it's okay, I trust this origin."

WHY THIS MATTERS:
  Without CORS config, your React frontend CANNOT talk to your FastAPI backend.
  This is a browser security feature to prevent malicious sites from making
  requests to your API using a user's cookies.

PRODUCTION BEST PRACTICE:
  - NEVER use allow_origins=["*"] in production
  - Whitelist only your frontend domain(s)
  - Be specific about allowed methods and headers
"""
app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.cors_origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


# ── Request Logging Middleware ────────────────────────────────────────
@app.middleware("http")
async def log_requests(request, call_next):
    """
    Log every incoming request with timing information.
    
    This is essential for:
    - Debugging slow endpoints
    - Monitoring API usage patterns
    - Identifying bottlenecks
    
    In production, you'd send these logs to a centralized system
    like ELK Stack (Elasticsearch, Logstash, Kibana) or Datadog.
    """
    start_time = time.time()
    response = await call_next(request)
    duration_ms = (time.time() - start_time) * 1000

    logger.info(
        f"{request.method} {request.url.path} → {response.status_code} ({duration_ms:.1f}ms)"
    )

    # Add timing header for client-side performance monitoring
    response.headers["X-Response-Time"] = f"{duration_ms:.1f}ms"
    return response


# ── Register Routers ─────────────────────────────────────────────────
app.include_router(api_router)


# ── Root Endpoint ────────────────────────────────────────────────────
@app.get("/", tags=["Root"])
async def root():
    """Root endpoint — API information and links."""
    return {
        "service": settings.APP_NAME,
        "version": settings.APP_VERSION,
        "description": settings.APP_DESCRIPTION,
        "docs": "/docs",
        "health": "/api/v1/health",
        "api": "/api/v1",
    }
