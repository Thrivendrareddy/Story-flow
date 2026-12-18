from __future__ import annotations

from dataclasses import dataclass
from datetime import date, datetime, timedelta, timezone
import hashlib
from typing import Any

from fastapi import HTTPException, status
from supabase import Client, create_client

from app.core.config import Settings, get_settings


@dataclass
class SupabaseTables:
    users: str = "users"
    learning_content: str = "learning_content"
    user_progress: str = "user_progress"
    streaks: str = "streaks"
    user_reminders: str = "user_reminders"


class SupabaseService:
    def __init__(self, settings: Settings):
        self.settings = settings
        self.tables = SupabaseTables()
        self._content_cache: list[dict[str, Any]] = []
        self._content_cache_at: datetime | None = None

        if not settings.supabase_url or not settings.supabase_service_role_key:
            raise RuntimeError("Supabase configuration missing. Set SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY.")

        self.client: Client = create_client(settings.supabase_url, settings.supabase_service_role_key)

    def get_user_by_email(self, email: str) -> dict[str, Any] | None:
        response = (
            self.client.table(self.tables.users)
            .select("user_id,name,email,password_hash,created_at")
            .eq("email", email.lower())
            .limit(1)
            .execute()
        )
        rows = response.data or []
        return rows[0] if rows else None

    def get_user_by_id(self, user_id: str) -> dict[str, Any] | None:
        response = (
            self.client.table(self.tables.users)
            .select("user_id,name,email,created_at,password_hash")
            .eq("user_id", user_id)
            .limit(1)
            .execute()
        )
        rows = response.data or []
        return rows[0] if rows else None

    def create_user(self, name: str, email: str, password_hash: str) -> dict[str, Any]:
        payload = {
            "name": name,
            "email": email.lower(),
            "password_hash": password_hash,
        }
        response = (
            self.client.table(self.tables.users)
            .insert(payload)
            .execute()
        )
        rows = response.data or []
        if not rows:
            raise HTTPException(status_code=status.HTTP_500_INTERNAL_SERVER_ERROR, detail="Could not create user")
        return rows[0]

    def list_learning_content(self) -> list[dict[str, Any]]:
        if self._content_cache_at and self._content_cache:
            cache_age = datetime.now(timezone.utc) - self._content_cache_at
            if cache_age.total_seconds() < 300:
                return self._content_cache

        response = (
            self.client.table(self.tables.learning_content)
            .select("content_id,theme,paragraph_text,difficulty_level")
            .order("content_id")
            .execute()
        )
        rows = response.data or []
        self._content_cache = rows
        self._content_cache_at = datetime.now(timezone.utc)
        return rows

    def get_daily_content_for_user(self, user_id: str, target_date: date, count: int) -> list[dict[str, Any]]:
        rows = self.list_learning_content()
        if not rows:
            return []

        safe_count = max(1, min(count, len(rows)))
        seed_source = f"{user_id}:{target_date.isoformat()}".encode("utf-8")
        offset = int(hashlib.sha256(seed_source).hexdigest(), 16) % len(rows)

        selected: list[dict[str, Any]] = []
        for i in range(safe_count):
            selected.append(rows[(offset + i) % len(rows)])
        return selected

    def mark_read(self, user_id: str, content_id: int, completion_status: bool, target_date: date) -> dict[str, Any]:
        iso_date = target_date.isoformat()
        existing = (
            self.client.table(self.tables.user_progress)
            .select("progress_id")
            .eq("user_id", user_id)
            .eq("content_id", content_id)
            .eq("date_read", iso_date)
            .limit(1)
            .execute()
        )

        rows = existing.data or []
        if rows:
            progress_id = rows[0]["progress_id"]
            update_resp = (
                self.client.table(self.tables.user_progress)
                .update({"completion_status": completion_status})
                .eq("progress_id", progress_id)
                .execute()
            )
            updated_rows = update_resp.data or []
            return updated_rows[0] if updated_rows else {"progress_id": progress_id}

        payload = {
            "user_id": user_id,
            "content_id": content_id,
            "date_read": iso_date,
            "completion_status": completion_status,
        }
        insert_resp = self.client.table(self.tables.user_progress).insert(payload).execute()
        inserted = insert_resp.data or []
        return inserted[0] if inserted else payload

    def get_streak(self, user_id: str) -> dict[str, Any] | None:
        response = (
            self.client.table(self.tables.streaks)
            .select("user_id,current_streak,longest_streak,last_active_date")
            .eq("user_id", user_id)
            .limit(1)
            .execute()
        )
        rows = response.data or []
        return rows[0] if rows else None

    def update_streak_for_activity(self, user_id: str, active_date: date) -> dict[str, Any]:
        streak = self.get_streak(user_id)

        if not streak:
            payload = {
                "user_id": user_id,
                "current_streak": 1,
                "longest_streak": 1,
                "last_active_date": active_date.isoformat(),
            }
            response = self.client.table(self.tables.streaks).insert(payload).execute()
            rows = response.data or []
            return rows[0] if rows else payload

        current_streak = int(streak.get("current_streak") or 0)
        longest_streak = int(streak.get("longest_streak") or 0)
        last_active_raw = streak.get("last_active_date")

        last_active = None
        if isinstance(last_active_raw, str) and last_active_raw:
            last_active = date.fromisoformat(last_active_raw)

        if last_active == active_date:
            new_current = current_streak
        elif last_active == active_date - timedelta(days=1):
            new_current = current_streak + 1
        else:
            new_current = 1

        new_longest = max(longest_streak, new_current)

        payload = {
            "current_streak": new_current,
            "longest_streak": new_longest,
            "last_active_date": active_date.isoformat(),
        }

        response = (
            self.client.table(self.tables.streaks)
            .update(payload)
            .eq("user_id", user_id)
            .execute()
        )
        rows = response.data or []
        if rows:
            return rows[0]

        return {
            "user_id": user_id,
            **payload,
        }

    def get_total_paragraphs_read(self, user_id: str) -> int:
        response = (
            self.client.table(self.tables.user_progress)
            .select("progress_id", count="exact")
            .eq("user_id", user_id)
            .eq("completion_status", True)
            .execute()
        )
        return int(response.count or 0)

    def get_progress_rows(self, user_id: str, start_date: date | None = None) -> list[dict[str, Any]]:
        query = (
            self.client.table(self.tables.user_progress)
            .select("date_read,completion_status")
            .eq("user_id", user_id)
            .eq("completion_status", True)
            .order("date_read")
        )
        if start_date:
            query = query.gte("date_read", start_date.isoformat())
        response = query.execute()
        return response.data or []

    def get_daily_activity(self, user_id: str, days: int = 30) -> dict[date, int]:
        start_date = date.today() - timedelta(days=days - 1)
        rows = self.get_progress_rows(user_id=user_id, start_date=start_date)

        result: dict[date, int] = {}
        for row in rows:
            day = date.fromisoformat(row["date_read"])
            result[day] = result.get(day, 0) + 1
        return result

    def upsert_push_token(self, user_id: str, token: str) -> dict[str, Any]:
        payload = {
            "user_id": user_id,
            "push_token": token,
            "updated_at": datetime.utcnow().isoformat(),
        }
        response = self.client.table(self.tables.user_reminders).upsert(payload, on_conflict="user_id").execute()
        rows = response.data or []
        return rows[0] if rows else payload

    def upsert_email_preference(self, user_id: str, email: str, enabled: bool, preferred_hour: int) -> dict[str, Any]:
        payload = {
            "user_id": user_id,
            "email": email.lower(),
            "email_enabled": enabled,
            "preferred_hour": preferred_hour,
            "updated_at": datetime.utcnow().isoformat(),
        }
        response = self.client.table(self.tables.user_reminders).upsert(payload, on_conflict="user_id").execute()
        rows = response.data or []
        return rows[0] if rows else payload


def get_supabase_service() -> SupabaseService:
    settings = get_settings()
    try:
        return SupabaseService(settings)
    except RuntimeError as exc:
        raise HTTPException(status_code=500, detail=str(exc)) from exc
