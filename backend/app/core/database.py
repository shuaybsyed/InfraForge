"""
InfraForge — Database Connection (SQLAlchemy Async)

WHY ASYNC?
In a web server handling many concurrent requests, synchronous database calls
block the event loop. With async (using asyncpg), the server can handle other
requests while waiting for database responses. This is critical for performance.

    Synchronous:   Request → DB Query (blocks 50ms) → Response
    Asynchronous:  Request → DB Query (yields control) → handles other requests → Response

ARCHITECTURE: Repository Pattern
    API Route → Service → Repository → Database
    
    The Repository layer abstracts database access. Services never write raw SQL
    or call SQLAlchemy directly. This makes it easy to:
    - Switch databases (PostgreSQL → MySQL)
    - Mock the database in tests
    - Optimize queries without changing business logic

HOW THIS WORKS AT SCALE:
    - Connection pooling prevents creating a new connection per request
    - Pool size is tuned based on expected concurrency
    - In production, you'd use PgBouncer as an external connection pooler
    - Read replicas handle read-heavy workloads

INTERVIEW QUESTION:
    Q: "What is connection pooling and why is it important?"
    A: "Database connections are expensive to create (TCP handshake, auth, etc.).
       Connection pooling maintains a set of pre-established connections that are
       reused across requests. This reduces latency and prevents exhausting the
       database's connection limit under high load."
"""

from sqlalchemy.ext.asyncio import (
    AsyncSession,
    async_sessionmaker,
    create_async_engine,
)
from sqlalchemy.orm import DeclarativeBase
from app.core.config import get_settings

settings = get_settings()

# ── Create the async engine ──────────────────────────────────────────
# The engine manages the connection pool and dialect (PostgreSQL via asyncpg)
engine = create_async_engine(
    settings.DATABASE_URL,
    # echo=True logs all SQL statements — useful for debugging, disable in prod
    echo=settings.DEBUG,
    # Pool configuration
    pool_size=20,        # Number of persistent connections in the pool
    max_overflow=10,     # Extra connections allowed beyond pool_size under load
    pool_pre_ping=True,  # Verify connections are alive before using them
    pool_recycle=3600,   # Recycle connections after 1 hour to prevent stale connections
)

# ── Session factory ──────────────────────────────────────────────────
# A session represents a "workspace" for database operations
# expire_on_commit=False prevents attributes from being expired after commit,
# which would cause additional queries when accessing them
AsyncSessionLocal = async_sessionmaker(
    engine,
    class_=AsyncSession,
    expire_on_commit=False,
)


# ── Base model class ─────────────────────────────────────────────────
# All ORM models will inherit from this base class
# SQLAlchemy 2.0 style using DeclarativeBase
class Base(DeclarativeBase):
    """
    Base class for all SQLAlchemy ORM models.
    
    Every database table in InfraForge will be a class that inherits from Base.
    SQLAlchemy uses this to:
    - Track all models and their relationships
    - Generate CREATE TABLE statements
    - Handle migrations via Alembic
    """
    pass


# ── Dependency injection ─────────────────────────────────────────────
async def get_db() -> AsyncSession:
    """
    FastAPI dependency that provides a database session per request.

    HOW THIS WORKS:
    1. When a request arrives, FastAPI calls this function
    2. A new session is created from the pool
    3. The route handler uses the session for database operations
    4. After the request completes (or fails), the session is closed
    5. The connection returns to the pool for reuse

    The 'yield' keyword makes this a generator dependency:
    - Code before yield runs BEFORE the request handler
    - Code after yield runs AFTER the request handler (cleanup)
    - If an exception occurs, the finally block still runs

    This is the "Unit of Work" pattern — each request gets its own
    isolated database transaction.
    """
    async with AsyncSessionLocal() as session:
        try:
            yield session
            await session.commit()
        except Exception:
            await session.rollback()
            raise
        finally:
            await session.close()
