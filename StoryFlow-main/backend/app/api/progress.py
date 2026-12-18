from datetime import date, timedelta

from fastapi import APIRouter, Depends, Query, Request

from app.core.dependencies import get_current_user, verify_csrf
from app.core.rate_limiter import limiter
from app.schemas.progress import DailyActivityPoint, MarkReadRequest, ProgressSummaryResponse, StreakResponse
from app.services.supabase_service import SupabaseService, get_supabase_service

router = APIRouter(prefix="/progress", tags=["progress"])


@router.post("/mark-read", response_model=StreakResponse)
@limiter.limit("90/minute")
def mark_read(
    request: Request,
    payload: MarkReadRequest,
    _: None = Depends(verify_csrf),
    current_user: dict = Depends(get_current_user),
    service: SupabaseService = Depends(get_supabase_service),
) -> StreakResponse:
    today = date.today()
    service.mark_read(
        user_id=current_user["user_id"],
        content_id=payload.content_id,
        completion_status=payload.completion_status,
        target_date=today,
    )

    streak = service.update_streak_for_activity(user_id=current_user["user_id"], active_date=today)
    return {
        "current_streak": streak.get("current_streak", 1),
        "longest_streak": streak.get("longest_streak", 1),
        "last_active_date": streak.get("last_active_date"),
    }


@router.get("/summary", response_model=ProgressSummaryResponse)
@limiter.limit("120/minute")
def get_progress_summary(
    request: Request,
    current_user: dict = Depends(get_current_user),
    service: SupabaseService = Depends(get_supabase_service),
) -> ProgressSummaryResponse:
    total_read = service.get_total_paragraphs_read(current_user["user_id"])
    streak = service.get_streak(current_user["user_id"]) or {
        "current_streak": 0,
        "longest_streak": 0,
    }

    return {
        "total_paragraphs_read": total_read,
        "current_streak": int(streak.get("current_streak", 0)),
        "longest_streak": int(streak.get("longest_streak", 0)),
    }


@router.get("/activity", response_model=list[DailyActivityPoint])
@limiter.limit("120/minute")
def get_activity(
    request: Request,
    days: int = Query(default=30, ge=7, le=90),
    current_user: dict = Depends(get_current_user),
    service: SupabaseService = Depends(get_supabase_service),
) -> list[DailyActivityPoint]:
    daily_map = service.get_daily_activity(user_id=current_user["user_id"], days=days)

    start = date.today() - timedelta(days=days - 1)
    points: list[DailyActivityPoint] = []
    for index in range(days):
        day = start + timedelta(days=index)
        points.append({"date": day, "count": daily_map.get(day, 0)})

    return points
