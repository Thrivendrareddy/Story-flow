from app.api.analytics import router as analytics_router
from app.api.auth import router as auth_router
from app.api.content import router as content_router
from app.api.health import router as health_router
from app.api.progress import router as progress_router
from app.api.reminders import router as reminders_router

__all__ = [
    "analytics_router",
    "auth_router",
    "content_router",
    "health_router",
    "progress_router",
    "reminders_router",
]
