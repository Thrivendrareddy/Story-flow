from functools import lru_cache

from pydantic import AnyHttpUrl, field_validator, model_validator
from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    app_env: str = "development"
    app_name: str = "StoryFlow API"
    api_prefix: str = "/api/v1"
    frontend_url: AnyHttpUrl = "http://localhost:3000"

    supabase_url: str = ""
    supabase_service_role_key: str = ""
    supabase_jwt_secret: str = ""

    jwt_secret_key: str = "change-me"
    jwt_algorithm: str = "HS256"
    jwt_access_token_minutes: int = 20
    jwt_refresh_token_days: int = 7

    csrf_cookie_name: str = "csrf_token"
    refresh_cookie_name: str = "refresh_token"
    secure_cookies: bool = False

    model_config = SettingsConfigDict(env_file=".env", env_file_encoding="utf-8", extra="ignore")

    @field_validator("api_prefix")
    @classmethod
    def normalize_prefix(cls, value: str) -> str:
        if not value.startswith("/"):
            return f"/{value}"
        return value.rstrip("/")

    @model_validator(mode="after")
    def validate_security_defaults(self) -> "Settings":
        if self.app_env.lower() != "production":
            return self

        insecure_defaults = {"", "change-me", "changeme", "default", "secret"}
        if self.jwt_secret_key.strip().lower() in insecure_defaults or len(self.jwt_secret_key) < 32:
            raise ValueError("jwt_secret_key must be at least 32 characters in production")

        if not self.secure_cookies:
            raise ValueError("secure_cookies must be true in production")

        if not self.supabase_url or not self.supabase_service_role_key:
            raise ValueError("supabase_url and supabase_service_role_key are required in production")

        return self


@lru_cache
def get_settings() -> Settings:
    return Settings()
