"""
InfraForge — Core Configuration

WHY THIS EXISTS:
Every production application needs centralized configuration management.
Instead of scattering environment variable reads throughout the codebase,
we use Pydantic Settings to:
  1. Validate all config at startup (fail fast if something's missing)
  2. Provide type safety and autocompletion
  3. Load from .env files automatically
  4. Document every config option in one place

HOW THIS WORKS IN PRODUCTION:
  - Companies like Stripe and Google use config management systems
  - Environment variables are injected by the orchestrator (K8s, ECS, etc.)
  - Secrets are pulled from vaults (HashiCorp Vault, AWS Secrets Manager)
  - Different environments (dev/staging/prod) use different configs

INTERVIEW QUESTION:
  Q: "How do you manage configuration across different environments?"
  A: "Use environment variables with a validated config class. Never hardcode
     secrets. Use a secrets manager in production. Config should be validated
     at startup so misconfigurations fail fast rather than causing runtime errors."
"""

from pydantic_settings import BaseSettings
from pydantic import Field
from functools import lru_cache


class Settings(BaseSettings):
    """
    Application settings loaded from environment variables.

    Pydantic Settings automatically reads from:
    1. Environment variables (highest priority)
    2. .env file (if it exists)
    3. Default values (lowest priority)
    """

    # ── Application ──────────────────────────────────────────────
    APP_NAME: str = "InfraForge"
    APP_VERSION: str = "0.1.0"
    APP_DESCRIPTION: str = "Enterprise Cloud Infrastructure Automation Platform"
    DEBUG: bool = Field(default=False, description="Enable debug mode")
    ENVIRONMENT: str = Field(
        default="development",
        description="Current environment: development, staging, production",
    )

    # ── Server ───────────────────────────────────────────────────
    HOST: str = "0.0.0.0"
    PORT: int = 8000
    ALLOWED_ORIGINS: str = Field(
        default="http://localhost:5173,http://localhost:3000",
        description="Comma-separated list of allowed CORS origins",
    )

    # ── Database (PostgreSQL) ────────────────────────────────────
    # Connection string format: postgresql+asyncpg://user:pass@host:port/dbname
    # We use asyncpg for async database access (non-blocking I/O)
    DATABASE_URL: str = Field(
        default="postgresql+asyncpg://infraforge:infraforge_secret@localhost:5432/infraforge",
        description="PostgreSQL connection string using asyncpg driver",
    )

    # ── Redis ────────────────────────────────────────────────────
    # Redis is used for caching, session storage, and pub/sub
    REDIS_URL: str = Field(
        default="redis://localhost:6379/0",
        description="Redis connection string",
    )

    # ── JWT Authentication ───────────────────────────────────────
    # These will be properly configured in Milestone 2
    JWT_SECRET_KEY: str = Field(
        default="dev-secret-key-change-in-production",
        description="Secret key for JWT token signing. MUST be changed in production!",
    )
    JWT_ALGORITHM: str = "HS256"
    JWT_ACCESS_TOKEN_EXPIRE_MINUTES: int = Field(
        default=30,
        description="Access token lifetime in minutes",
    )
    JWT_REFRESH_TOKEN_EXPIRE_DAYS: int = Field(
        default=7,
        description="Refresh token lifetime in days",
    )

    # ── Encryption ───────────────────────────────────────────────
    ENCRYPTION_KEY: str = Field(
        default="dev-encryption-key-change-in-production",
        description="AES encryption key for secrets storage",
    )

    @property
    def cors_origins(self) -> list[str]:
        """Parse comma-separated origins into a list."""
        return [origin.strip() for origin in self.ALLOWED_ORIGINS.split(",")]

    model_config = {
        "env_file": ".env",
        "env_file_encoding": "utf-8",
        "case_sensitive": True,
    }


@lru_cache()
def get_settings() -> Settings:
    """
    Cached settings instance.

    WHY lru_cache?
    Settings are read once and reused. Without caching, every request
    would re-read and re-validate environment variables. lru_cache ensures
    we only do this once for the lifetime of the application.

    This is a common pattern in FastAPI applications — see FastAPI docs
    on Settings and Environment Variables.
    """
    return Settings()
