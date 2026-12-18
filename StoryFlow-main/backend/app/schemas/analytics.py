from pydantic import BaseModel


class ChartPoint(BaseModel):
    label: str
    value: int


class AnalyticsOverviewResponse(BaseModel):
    daily_activity: list[ChartPoint]
    weekly_activity: list[ChartPoint]
    monthly_activity: list[ChartPoint]
    total_paragraphs_read: int
