# ============================================================
# InfraForge Backend — Dockerfile
# ============================================================
#
# MULTI-STAGE BUILDS explained:
#   We don't use multi-stage here (yet) because we're in dev mode.
#   In Milestone 10, we'll create a production Dockerfile with:
#   - Stage 1: Install dependencies
#   - Stage 2: Copy only what's needed (smaller image)
#
# WHY SLIM?
#   python:3.12-slim is ~150MB vs python:3.12 at ~1GB
#   Smaller images = faster deploys, less attack surface
#
# SECURITY BEST PRACTICES:
#   - Don't run as root (we create a non-root user)
#   - Pin the base image version
#   - Don't include unnecessary tools
#   - Use .dockerignore to exclude secrets and dev files
# ============================================================

FROM python:3.12-slim

# Set environment variables
# PYTHONDONTWRITEBYTECODE: Prevents Python from writing .pyc files
# PYTHONUNBUFFERED: Forces stdout/stderr to be unbuffered (important for Docker logs)
ENV PYTHONDONTWRITEBYTECODE=1
ENV PYTHONUNBUFFERED=1

# Set working directory inside the container
WORKDIR /app

# Install system dependencies
# gcc and libpq-dev are needed for building asyncpg
RUN apt-get update && \
    apt-get install -y --no-install-recommends gcc libpq-dev && \
    rm -rf /var/lib/apt/lists/*

# Copy requirements first (Docker layer caching optimization)
# If requirements.txt hasn't changed, Docker reuses the cached layer
# This means pip install doesn't re-run on every code change
COPY requirements.txt .
RUN pip install --no-cache-dir --upgrade pip && \
    pip install --no-cache-dir -r requirements.txt

# Copy application code
COPY . .

# Create non-root user for security
RUN adduser --disabled-password --gecos "" appuser
USER appuser

# Expose the application port
EXPOSE 8000

# Health check — Docker will mark container as unhealthy if this fails
HEALTHCHECK --interval=30s --timeout=5s --start-period=10s --retries=3 \
    CMD python -c "import httpx; httpx.get('http://localhost:8000/api/v1/health/live')" || exit 1

# Run the application
# --host 0.0.0.0 makes it accessible outside the container
# --reload enables auto-reload on code changes (dev mode only)
CMD ["uvicorn", "app.main:app", "--host", "0.0.0.0", "--port", "8000", "--reload"]
