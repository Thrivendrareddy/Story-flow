from datetime import datetime, timezone

import bleach
from fastapi import APIRouter, Cookie, Depends, HTTPException, Request, Response, status

from app.core.config import get_settings
from app.core.dependencies import get_current_user, verify_csrf
from app.core.rate_limiter import limiter
from app.core.security import (
    TokenError,
    create_access_token,
    create_csrf_token,
    create_refresh_token,
    decode_token,
    hash_password,
    verify_password,
)
from app.schemas.auth import AuthResponse, LoginRequest, RegisterRequest
from app.services.supabase_service import SupabaseService, get_supabase_service

router = APIRouter(prefix="/auth", tags=["auth"])


def _set_cookie_flags(response: Response, value: str, is_refresh: bool = False) -> None:
    settings = get_settings()
    max_age = settings.jwt_refresh_token_days * 24 * 60 * 60 if is_refresh else 24 * 60 * 60
    response.set_cookie(
        key=settings.refresh_cookie_name if is_refresh else settings.csrf_cookie_name,
        value=value,
        httponly=is_refresh,
        secure=settings.secure_cookies,
        samesite="strict",
        max_age=max_age,
        path="/",
    )


def _build_auth_response(response: Response, user: dict) -> AuthResponse:
    access_token = create_access_token(user["user_id"])
    refresh_token = create_refresh_token(user["user_id"])
    csrf_token = create_csrf_token()

    _set_cookie_flags(response, refresh_token, is_refresh=True)
    _set_cookie_flags(response, csrf_token, is_refresh=False)

    return AuthResponse(
        user={
            "user_id": user["user_id"],
            "name": user["name"],
            "email": user["email"],
            "created_at": user["created_at"],
        },
        access_token=access_token,
    )


@router.get("/csrf-token")
@limiter.limit("30/minute")
def get_csrf_token(request: Request, response: Response) -> dict:
    token = create_csrf_token()
    _set_cookie_flags(response, token, is_refresh=False)
    return {"csrf_token": token}


@router.post("/register", response_model=AuthResponse)
@limiter.limit("10/minute")
def register(
    request: Request,
    response: Response,
    payload: RegisterRequest,
    _: None = Depends(verify_csrf),
    service: SupabaseService = Depends(get_supabase_service),
) -> AuthResponse:
    existing = service.get_user_by_email(payload.email)
    if existing:
        raise HTTPException(status_code=status.HTTP_409_CONFLICT, detail="Email already registered")

    safe_name = bleach.clean(payload.name, tags=[], strip=True)
    hashed = hash_password(payload.password)

    user = service.create_user(name=safe_name, email=payload.email, password_hash=hashed)
    return _build_auth_response(response, user)


@router.post("/login", response_model=AuthResponse)
@limiter.limit("12/minute")
def login(
    request: Request,
    response: Response,
    payload: LoginRequest,
    _: None = Depends(verify_csrf),
    service: SupabaseService = Depends(get_supabase_service),
) -> AuthResponse:
    user = service.get_user_by_email(payload.email)
    if not user or not verify_password(payload.password, user["password_hash"]):
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Invalid credentials")

    return _build_auth_response(response, user)


@router.post("/refresh")
@limiter.limit("30/minute")
def refresh_token(
    request: Request,
    response: Response,
    _: None = Depends(verify_csrf),
    refresh_token: str | None = Cookie(default=None),
    service: SupabaseService = Depends(get_supabase_service),
) -> dict:
    settings = get_settings()
    token = refresh_token or request.cookies.get(settings.refresh_cookie_name)
    if not token:
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Missing refresh token")

    try:
        payload = decode_token(token, expected_type="refresh")
    except TokenError:
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Invalid refresh token")

    user = service.get_user_by_id(payload["sub"])
    if not user:
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="User not found")

    access_token = create_access_token(user["user_id"])
    new_refresh = create_refresh_token(user["user_id"])
    _set_cookie_flags(response, new_refresh, is_refresh=True)
    _set_cookie_flags(response, create_csrf_token(), is_refresh=False)

    return {"access_token": access_token, "token_type": "bearer"}


@router.post("/logout")
@limiter.limit("30/minute")
def logout(
    request: Request,
    response: Response,
    _: None = Depends(verify_csrf),
) -> dict:
    settings = get_settings()
    response.delete_cookie(settings.refresh_cookie_name, path="/")
    response.delete_cookie(settings.csrf_cookie_name, path="/")
    return {"message": "Logged out"}


@router.get("/me")
def get_me(current_user: dict = Depends(get_current_user)) -> dict:
    return {
        "user_id": current_user["user_id"],
        "name": current_user["name"],
        "email": current_user["email"],
        "created_at": current_user["created_at"],
        "server_time": datetime.now(timezone.utc).isoformat(),
    }
