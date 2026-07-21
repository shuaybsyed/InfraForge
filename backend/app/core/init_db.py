"""
InfraForge — Database Initialization and Seed Data

Creates tables and populates demo data for the dashboard.
Run with: python -m app.core.init_db
"""

import asyncio
import uuid
import random
from datetime import datetime, timezone, timedelta

from app.core.database import engine, AsyncSessionLocal, Base
from app.models import *  # Import all models so they register with Base
from app.core.security import hash_password


async def init_db():
    """Create all tables."""
    async with engine.begin() as conn:
        await conn.run_sync(Base.metadata.create_all)
    print("✅ Database tables created.")


async def seed_data():
    """Populate the database with demo data."""
    async with AsyncSessionLocal() as db:
        # Check if data already exists
        from sqlalchemy import select, func
        count = (await db.execute(select(func.count(User.id)))).scalar()
        if count and count > 0:
            print("⏭️  Data already exists, skipping seed.")
            return

        # Create organization
        org = Organization(
            id=str(uuid.uuid4()),
            name="InfraForge Labs",
            slug="infraforge-labs",
            plan=OrgPlan.TEAM,
            max_projects=20,
            max_members=50,
        )
        db.add(org)

        # Create users
        users_data = [
            ("Sarah Chen", "sarah@infraforge.dev", UserRole.ADMIN),
            ("Marcus Rivera", "marcus@infraforge.dev", UserRole.DEVOPS),
            ("Elena Volkov", "elena@infraforge.dev", UserRole.DEVELOPER),
            ("James Park", "james@infraforge.dev", UserRole.DEVELOPER),
            ("Aisha Patel", "aisha@infraforge.dev", UserRole.VIEWER),
        ]
        users = []
        for name, email, role in users_data:
            user = User(
                id=str(uuid.uuid4()),
                email=email,
                full_name=name,
                hashed_password=hash_password("password123"),
                role=role,
                organization_id=org.id,
            )
            db.add(user)
            users.append(user)

        # Create projects
        projects_data = [
            ("Payment Gateway", "Core payment processing microservice", CloudProvider.AWS, EnvironmentType.PRODUCTION),
            ("User Authentication", "OAuth2 and identity management service", CloudProvider.GCP, EnvironmentType.PRODUCTION),
            ("Data Pipeline", "ETL pipeline for analytics data processing", CloudProvider.AWS, EnvironmentType.STAGING),
            ("Mobile API", "REST API for iOS and Android apps", CloudProvider.AZURE, EnvironmentType.PRODUCTION),
            ("ML Model Server", "Machine learning model inference service", CloudProvider.GCP, EnvironmentType.DEVELOPMENT),
        ]
        projects = []
        for name, desc, provider, env in projects_data:
            proj = Project(
                id=str(uuid.uuid4()),
                name=name,
                description=desc,
                cloud_provider=provider,
                environment=env,
                organization_id=org.id,
                resource_count=random.randint(3, 12),
                deployment_count=random.randint(10, 300),
            )
            db.add(proj)
            projects.append(proj)

        await db.flush()

        # Create resources for each project
        resource_templates = [
            ("api-gateway", ResourceType.LOAD_BALANCER, "us-east-1", {"type": "ALB"}),
            ("app-cluster", ResourceType.KUBERNETES, "us-east-1", {"nodes": 4, "cpu": "16 vCPU"}),
            ("primary-db", ResourceType.DATABASE, "us-east-1", {"engine": "PostgreSQL 16", "storage": "500 GB"}),
            ("cache-cluster", ResourceType.REDIS, "us-east-1", {"memory": "13 GB"}),
            ("data-store", ResourceType.STORAGE, "us-east-1", {"capacity": "1 TB"}),
        ]
        for proj in projects:
            for name, rtype, region, specs in resource_templates[:random.randint(2, 5)]:
                resource = Resource(
                    name=f"{proj.name.lower().replace(' ', '-')}-{name}",
                    type=rtype,
                    status=random.choice([ResourceStatus.RUNNING, ResourceStatus.RUNNING, ResourceStatus.RUNNING, ResourceStatus.PROVISIONING]),
                    provider=proj.cloud_provider.value,
                    region=region,
                    specs=specs,
                    cost_per_hour=round(random.uniform(0.02, 1.5), 2),
                    project_id=proj.id,
                )
                db.add(resource)

        # Create deployments
        versions = ["v1.0.0", "v1.1.0", "v1.2.0", "v2.0.0", "v2.1.0", "v2.2.0", "v2.3.0", "v2.4.0"]
        messages = [
            "Fix payment timeout handling",
            "Add multi-factor authentication",
            "Optimize database queries",
            "Update API schema",
            "Refactor validation logic",
            "Add rate limiting",
            "Fix memory leak",
            "Update dependencies",
        ]
        for proj in projects:
            for i in range(random.randint(5, 15)):
                author = random.choice(users)
                dep_status = random.choices(
                    [DeploymentStatus.LIVE, DeploymentStatus.FAILED, DeploymentStatus.DEPLOYING],
                    weights=[85, 10, 5],
                )[0]
                started = datetime.now(timezone.utc) - timedelta(hours=random.randint(1, 168))
                deployment = Deployment(
                    version=random.choice(versions),
                    commit_hash=uuid.uuid4().hex[:7],
                    commit_message=random.choice(messages),
                    author=author.full_name,
                    status=dep_status,
                    strategy=random.choice([DeploymentStrategy.ROLLING, DeploymentStrategy.BLUE_GREEN, DeploymentStrategy.CANARY]),
                    project_id=proj.id,
                    started_at=started,
                    completed_at=started + timedelta(minutes=random.randint(2, 8)) if dep_status != DeploymentStatus.DEPLOYING else None,
                    duration_seconds=random.randint(120, 480) if dep_status != DeploymentStatus.DEPLOYING else None,
                )
                db.add(deployment)

        # Create secrets
        secret_keys = ["DATABASE_URL", "REDIS_URL", "API_KEY", "JWT_SECRET", "AWS_ACCESS_KEY"]
        from app.api.v1.secrets import _encrypt
        for proj in projects[:3]:
            for key in random.sample(secret_keys, 3):
                secret = Secret(
                    key=key,
                    encrypted_value=_encrypt(f"secret-value-for-{key.lower()}"),
                    description=f"{key} for {proj.name}",
                    project_id=proj.id,
                    created_by=users[0].id,
                )
                db.add(secret)

        await db.commit()
        print(f"✅ Seeded: {len(users)} users, {len(projects)} projects, resources, deployments, secrets")


async def main():
    await init_db()
    await seed_data()


if __name__ == "__main__":
    asyncio.run(main())
