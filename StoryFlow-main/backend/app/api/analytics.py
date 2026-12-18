from collections import defaultdict
from datetime import date, timedelta

from fastapi import APIRouter, Depends, Request

from app.core.dependencies import get_current_user
from app.core.rate_limiter import limiter
from app.schemas.analytics import AnalyticsOverviewResponse, ChartPoint
from app.services.supabase_service import SupabaseService, get_supabase_service

router = APIRouter(prefix="/analytics", tags=["analytics"])


@router.get("/overview", response_model=AnalyticsOverviewResponse)
@limiter.limit("90/minute")
def analytics_overview(
    request: Request,
    current_user: dict = Depends(get_current_user),
    service: SupabaseService = Depends(get_supabase_service),
) -> AnalyticsOverviewResponse:
    today = date.today()
    rows = service.get_progress_rows(user_id=current_user["user_id"], start_date=today - timedelta(days=180))

    day_counts: defaultdict[date, int] = defaultdict(int)
    week_counts: defaultdict[str, int] = defaultdict(int)
    month_counts: defaultdict[str, int] = defaultdict(int)

    for row in rows:
        row_day = date.fromisoformat(row["date_read"])
        day_counts[row_day] += 1

        iso_year, iso_week, _ = row_day.isocalendar()
        week_key = f"{iso_year}-W{iso_week:02d}"
        week_counts[week_key] += 1

        month_key = row_day.strftime("%Y-%m")
        month_counts[month_key] += 1

    daily_activity: list[ChartPoint] = []
    for i in range(6, -1, -1):
        d = today - timedelta(days=i)
        daily_activity.append({"label": d.strftime("%a"), "value": day_counts.get(d, 0)})

    weekly_activity: list[ChartPoint] = []
    for i in range(7, -1, -1):
        week_day = today - timedelta(days=today.weekday(), weeks=i)
        y, w, _ = week_day.isocalendar()
        key = f"{y}-W{w:02d}"
        weekly_activity.append({"label": f"W{w:02d}", "value": week_counts.get(key, 0)})

    monthly_activity: list[ChartPoint] = []
    month_cursor = date(today.year, today.month, 1)
    ordered_months: list[str] = []
    for _ in range(6):
        ordered_months.append(month_cursor.strftime("%Y-%m"))
        if month_cursor.month == 1:
            month_cursor = date(month_cursor.year - 1, 12, 1)
        else:
            month_cursor = date(month_cursor.year, month_cursor.month - 1, 1)

    for month_key in reversed(ordered_months):
        label = month_key[-2:]
        monthly_activity.append({"label": label, "value": month_counts.get(month_key, 0)})

    return {
        "daily_activity": daily_activity,
        "weekly_activity": weekly_activity,
        "monthly_activity": monthly_activity,
        "total_paragraphs_read": service.get_total_paragraphs_read(current_user["user_id"]),
    }
