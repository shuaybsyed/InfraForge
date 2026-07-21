"""
InfraForge — Secrets API with AES Encryption
"""

import base64
from cryptography.fernet import Fernet
from cryptography.hazmat.primitives import hashes
from cryptography.hazmat.primitives.kdf.pbkdf2 import PBKDF2HMAC
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select

from app.core.database import get_db
from app.core.config import get_settings
from app.core.dependencies import get_current_user
from app.models.user import User
from app.models.secret import Secret
from app.schemas.auth import SecretCreate, SecretResponse

router = APIRouter(prefix="/projects/{project_id}/secrets", tags=["Secrets"])
settings = get_settings()


def _get_fernet():
    kdf = PBKDF2HMAC(
        algorithm=hashes.SHA256(),
        length=32,
        salt=b"infraforge-salt",
        iterations=100_000,
    )
    key = base64.urlsafe_b64encode(kdf.derive(settings.ENCRYPTION_KEY.encode()))
    return Fernet(key)


def _encrypt(value: str) -> str:
    f = _get_fernet()
    return f.encrypt(value.encode()).decode()


def _decrypt(encrypted: str) -> str:
    f = _get_fernet()
    return f.decrypt(encrypted.encode()).decode()


@router.get("/", response_model=list[SecretResponse])
async def list_secrets(
    project_id: str,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    result = await db.execute(
        select(Secret).where(Secret.project_id == project_id).order_by(Secret.key)
    )
    return result.scalars().all()


@router.post("/", response_model=SecretResponse, status_code=status.HTTP_201_CREATED)
async def create_secret(
    project_id: str,
    data: SecretCreate,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    # Check if key already exists
    existing = await db.execute(
        select(Secret).where(Secret.project_id == project_id, Secret.key == data.key)
    )
    if existing.scalar_one_or_none():
        raise HTTPException(status_code=409, detail=f"Secret '{data.key}' already exists")

    secret = Secret(
        key=data.key,
        encrypted_value=_encrypt(data.value),
        description=data.description,
        project_id=project_id,
        created_by=current_user.id,
    )
    db.add(secret)
    await db.flush()
    await db.commit()
    await db.refresh(secret)
    return secret


@router.get("/{secret_id}/reveal")
async def reveal_secret(
    project_id: str,
    secret_id: str,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    result = await db.execute(select(Secret).where(Secret.id == secret_id))
    secret = result.scalar_one_or_none()
    if not secret:
        raise HTTPException(status_code=404, detail="Secret not found")
    return {"key": secret.key, "value": _decrypt(secret.encrypted_value)}


@router.delete("/{secret_id}", status_code=status.HTTP_204_NO_CONTENT)
async def delete_secret(
    project_id: str,
    secret_id: str,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    result = await db.execute(select(Secret).where(Secret.id == secret_id))
    secret = result.scalar_one_or_none()
    if not secret:
        raise HTTPException(status_code=404, detail="Secret not found")
    await db.delete(secret)
    await db.commit()
