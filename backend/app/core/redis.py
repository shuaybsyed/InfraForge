"""
InfraForge — Redis Connection

WHY REDIS?
Redis is an in-memory data store used for:
  1. Caching — Store frequently accessed data (e.g., user sessions, dashboard stats)
  2. Rate limiting — Track request counts per user/IP
  3. Pub/Sub — Real-time notifications between services
  4. Job queues — Background task management
  5. Session storage — Store JWT refresh tokens

WHY NOT JUST USE POSTGRESQL FOR EVERYTHING?
  PostgreSQL stores data on disk → slower reads (~1-5ms)
  Redis stores data in memory  → blazing fast reads (~0.1ms)
  
  For data that's read frequently but changes rarely (like cached dashboard
  metrics), Redis is 10-50x faster than hitting the database.

HOW THIS WORKS AT SCALE:
  - Redis Cluster for horizontal scaling
  - Redis Sentinel for high availability (automatic failover)
  - Separate Redis instances for cache vs. sessions vs. queues
  - TTL (Time To Live) on keys to prevent memory bloat

INTERVIEW QUESTION:
  Q: "When would you use Redis vs. a traditional database?"
  A: "Redis is ideal for ephemeral, frequently-accessed data: caching,
     sessions, rate limiting, pub/sub. Use a traditional DB for durable,
     relational data. In InfraForge, we cache dashboard metrics in Redis
     but store deployment history in PostgreSQL."
"""

import redis.asyncio as redis
from app.core.config import get_settings

settings = get_settings()

# ── Redis connection pool ────────────────────────────────────────────
# We use a connection pool (same concept as database connection pooling)
# to reuse connections across requests
redis_pool = redis.ConnectionPool.from_url(
    settings.REDIS_URL,
    max_connections=20,
    decode_responses=True,  # Return strings instead of bytes
)


async def get_redis() -> redis.Redis:
    """
    FastAPI dependency that provides a Redis client.
    
    Unlike the database session, Redis connections are lighter weight
    and can be shared more freely. We still use a pool to prevent
    creating too many connections.
    """
    return redis.Redis(connection_pool=redis_pool)


async def close_redis():
    """Close the Redis connection pool during shutdown."""
    await redis_pool.aclose()
