from fastapi import APIRouter, Depends, Request

from app.core.dependencies import get_current_user, verify_csrf
from app.core.rate_limiter import limiter
from app.schemas.reminder import EmailReminderRequest, PushTokenRequest
from app.services.supabase_service import SupabaseService, get_supabase_service

router = APIRouter(prefix="/reminders", tags=["reminders"])


@router.post("/push-token")
@limiter.limit("30/minute")
def save_push_token(
    request: Request,
    payload: PushTokenRequest,
    _: None = Depends(verify_csrf),
    current_user: dict = Depends(get_current_user),
    service: SupabaseService = Depends(get_supabase_service),
) -> dict:
    service.upsert_push_token(user_id=current_user["user_id"], token=payload.token)
    return {"message": "Push token saved"}


@router.post("/email")
@limiter.limit("30/minute")
def save_email_preference(
    request: Request,
    payload: EmailReminderRequest,
    _: None = Depends(verify_csrf),
    current_user: dict = Depends(get_current_user),
    service: SupabaseService = Depends(get_supabase_service),
) -> dict:
    service.upsert_email_preference(
        user_id=current_user["user_id"],
        email=payload.email,
        enabled=payload.enabled,
        preferred_hour=payload.preferred_hour,
    )
    return {"message": "Email reminder preference saved"}
