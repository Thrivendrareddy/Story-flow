from fastapi import Depends, Header, HTTPException, Request, status

from app.core.config import get_settings
from app.core.security import TokenError, decode_token
from app.services.supabase_service import SupabaseService, get_supabase_service


def get_bearer_token(authorization: str = Header(default="")) -> str:
    if not authorization or not authorization.lower().startswith("bearer "):
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Missing bearer token")
    return authorization.split(" ", 1)[1].strip()


def get_current_user(
    token: str = Depends(get_bearer_token),
    service: SupabaseService = Depends(get_supabase_service),
) -> dict:
    try:
        payload = decode_token(token, expected_type="access")
    except TokenError:
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Invalid access token")

    user = service.get_user_by_id(payload["sub"])
    if not user:
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="User not found")
    return user


def verify_csrf(request: Request, x_csrf_token: str = Header(default="")) -> None:
    settings = get_settings()
    if request.method in {"GET", "HEAD", "OPTIONS"}:
        return

    csrf_cookie = request.cookies.get(settings.csrf_cookie_name, "")
    if not csrf_cookie or not x_csrf_token or csrf_cookie != x_csrf_token:
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="CSRF validation failed")
