from __future__ import annotations

import json
from pathlib import Path

from supabase import create_client

from app.core.config import get_settings

DATA_FILE = Path(__file__).resolve().parents[1] / "data" / "learning_content.json"


def main() -> None:
    settings = get_settings()
    if not settings.supabase_url or not settings.supabase_service_role_key:
        raise RuntimeError("Missing SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY")

    rows = json.loads(DATA_FILE.read_text(encoding="utf-8"))

    client = create_client(settings.supabase_url, settings.supabase_service_role_key)
    response = client.table("learning_content").upsert(rows, on_conflict="content_id").execute()

    inserted = len(response.data or [])
    print(f"Seed complete. Upserted rows: {inserted}")


if __name__ == "__main__":
    main()
