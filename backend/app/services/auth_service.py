"""
InfraForge — Auth Service

Business logic for authentication: registration, login, token refresh.
"""

import re
from datetime import datetime, timezone
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from fastapi import HTTPException, status

from app.models.user import User, RefreshToken, UserRole
from app.models.organization import Organization
from app.core.security import hash_password, verify_password, create_access_token, create_refresh_token, decode_token
from app.core.config import get_settings
from app.schemas.auth import RegisterRequest, TokenResponse, UserResponse

settings = get_settings()


def _slugify(name: str) -> str:
    slug = re.sub(r'[^a-zA-Z0-9\s-]', '', name.lower())
    return re.sub(r'[\s]+', '-', slug.strip())


async def register_user(db: AsyncSession, data: RegisterRequest) -> tuple[UserResponse, TokenResponse]:
    # Check if email already exists
    existing = await db.execute(select(User).where(User.email == data.email))
    if existing.scalar_one_or_none():
        raise HTTPException(status_code=status.HTTP_409_CONFLICT, detail="Email already registered")

    # Create organization if name provided
    org = None
    if data.organization_name:
        org = Organization(name=data.organization_name, slug=_slugify(data.organization_name))
        db.add(org)
        await db.flush()

    # Create user
    user = User(
        email=data.email,
        full_name=data.full_name,
        hashed_password=hash_password(data.password),
        role=UserRole.ADMIN if org else UserRole.DEVELOPER,
        organization_id=org.id if org else None,
    )
    db.add(user)
    await db.flush()

    # Generate tokens
    tokens = await _create_tokens(db, user)
    await db.commit()

    user_response = UserResponse.model_validate(user)
    return user_response, tokens


async def login_user(db: AsyncSession, email: str, password: str) -> tuple[UserResponse, TokenResponse]:
    result = await db.execute(select(User).where(User.email == email))
    user = result.scalar_one_or_none()

    if not user or not verify_password(password, user.hashed_password):
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Invalid email or password")
    
    if not user.is_active:
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="Account is deactivated")

    tokens = await _create_tokens(db, user)
    await db.commit()

    user_response = UserResponse.model_validate(user)
    return user_response, tokens


async def refresh_access_token(db: AsyncSession, refresh_token_str: str) -> TokenResponse:
    payload = decode_token(refresh_token_str)
    if not payload or payload.get("type") != "refresh":
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Invalid refresh token")

    # Find and validate stored refresh token
    result = await db.execute(
        select(RefreshToken).where(
            RefreshToken.token == refresh_token_str,
            RefreshToken.is_revoked == False,
        )
    )
    stored_token = result.scalar_one_or_none()
    if not stored_token or stored_token.expires_at < datetime.now(timezone.utc):
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Refresh token expired or revoked")

    # Revoke old refresh token (rotation)
    stored_token.is_revoked = True

    # Get user and create new tokens
    user_result = await db.execute(select(User).where(User.id == stored_token.user_id))
    user = user_result.scalar_one_or_none()
    if not user:
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="User not found")

    tokens = await _create_tokens(db, user)
    await db.commit()
    return tokens


async def _create_tokens(db: AsyncSession, user: User) -> TokenResponse:
    access_token = create_access_token({"sub": user.id, "email": user.email, "role": user.role.value})
    refresh_token_str, refresh_expires = create_refresh_token({"sub": user.id})

    refresh_token = RefreshToken(
        token=refresh_token_str,
        user_id=user.id,
        expires_at=refresh_expires,
    )
    db.add(refresh_token)

    return TokenResponse(
        access_token=access_token,
        refresh_token=refresh_token_str,
        expires_in=settings.JWT_ACCESS_TOKEN_EXPIRE_MINUTES * 60,
    )
