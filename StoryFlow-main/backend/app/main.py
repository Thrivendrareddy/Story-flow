import os

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from slowapi.errors import RateLimitExceeded
from slowapi.middleware import SlowAPIMiddleware
from slowapi.extension import _rate_limit_exceeded_handler

from app.api import (
    analytics_router,
    auth_router,
    content_router,
    health_router,
    progress_router,
    reminders_router,
)
from app.core.config import get_settings
from app.core.rate_limiter import limiter
from app.middleware.security_headers import SecurityHeadersMiddleware

settings = get_settings()
allow_legacy_backend = os.getenv("ALLOW_LEGACY_BACKEND", "false").strip().lower() == "true"
if settings.app_env.lower() == "production" and not allow_legacy_backend:
    raise RuntimeError(
        "Legacy backend deployment is disabled by default. Use frontend Next.js API routes, "
        "or set ALLOW_LEGACY_BACKEND=true only if you intentionally want the legacy stack."
    )

app = FastAPI(title=settings.app_name)
app.state.limiter = limiter
app.add_exception_handler(RateLimitExceeded, _rate_limit_exceeded_handler)

app.add_middleware(SecurityHeadersMiddleware)
app.add_middleware(SlowAPIMiddleware)
app.add_middleware(
    CORSMiddleware,
    allow_origins=[str(settings.frontend_url)],
    allow_credentials=True,
    allow_methods=["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
    allow_headers=["Authorization", "Content-Type", "X-CSRF-Token"],
)

app.include_router(health_router)
app.include_router(auth_router, prefix=settings.api_prefix)
app.include_router(content_router, prefix=settings.api_prefix)
app.include_router(progress_router, prefix=settings.api_prefix)
app.include_router(analytics_router, prefix=settings.api_prefix)
app.include_router(reminders_router, prefix=settings.api_prefix)
