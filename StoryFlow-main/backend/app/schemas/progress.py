from datetime import date

from pydantic import BaseModel, Field


class MarkReadRequest(BaseModel):
    content_id: int = Field(gt=0)
    completion_status: bool = True


class StreakResponse(BaseModel):
    current_streak: int
    longest_streak: int
    last_active_date: date | None = None


class ProgressSummaryResponse(BaseModel):
    total_paragraphs_read: int
    current_streak: int
    longest_streak: int


class DailyActivityPoint(BaseModel):
    date: date
    count: int
