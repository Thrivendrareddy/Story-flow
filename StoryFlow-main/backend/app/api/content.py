from datetime import date

from fastapi import APIRouter, Depends, Query, Request

from app.core.dependencies import get_current_user
from app.core.rate_limiter import limiter
from app.schemas.content import LearningContentResponse
from app.services.supabase_service import SupabaseService, get_supabase_service

router = APIRouter(prefix="/content", tags=["content"])


@router.get("/daily", response_model=list[LearningContentResponse])
@limiter.limit("90/minute")
def get_daily_content(
    request: Request,
    count: int = Query(default=6, ge=1, le=12),
    current_user: dict = Depends(get_current_user),
    service: SupabaseService = Depends(get_supabase_service),
) -> list[LearningContentResponse]:
    return service.get_daily_content_for_user(user_id=current_user["user_id"], target_date=date.today(), count=count)
