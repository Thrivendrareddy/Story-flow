#!/usr/bin/env bash
set -euo pipefail

PORT="${PORT:-3201}"
BASE_URL="${BASE_URL:-http://127.0.0.1:${PORT}}"
START_SERVER="${START_SERVER:-0}"
ROOT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
TMPDIR="$(mktemp -d)"
SERVER_PID=""

cleanup() {
  if [[ -n "$SERVER_PID" ]]; then
    kill "$SERVER_PID" >/dev/null 2>&1 || true
    wait "$SERVER_PID" >/dev/null 2>&1 || true
  fi
  rm -rf "$TMPDIR"
}
trap cleanup EXIT

if [[ "$START_SERVER" == "1" ]]; then
  (
    cd "$ROOT_DIR"
    PUBLIC_APP_URL="${PUBLIC_APP_URL:-$BASE_URL}" npm run build >/tmp/storyflow_e2e_build.log 2>&1
    PUBLIC_APP_URL="${PUBLIC_APP_URL:-$BASE_URL}" ALLOW_INSECURE_LOCAL_COOKIES=true npm run start -- --hostname 127.0.0.1 --port "$PORT"
  ) >/tmp/storyflow_e2e_server.log 2>&1 &
  SERVER_PID="$!"

  ready=0
  for _ in $(seq 1 30); do
    if curl -sS "${BASE_URL}/api/health" >/dev/null 2>&1; then
      ready=1
      break
    fi
    sleep 1
  done

  if [[ "$ready" -ne 1 ]]; then
    echo "E2E smoke: server failed to start."
    if [[ -f /tmp/storyflow_e2e_build.log ]]; then
      echo "---- build log ----"
      cat /tmp/storyflow_e2e_build.log
    fi
    echo "---- server log ----"
    cat /tmp/storyflow_e2e_server.log
    exit 1
  fi
fi

failures=0

assert_status() {
  local name="$1"
  local expected="$2"
  local actual="$3"
  local body="$4"

  if [[ "$actual" == "$expected" ]]; then
    echo "PASS $name => $actual"
    return
  fi

  echo "FAIL $name => expected $expected got $actual body=$body"
  failures=$((failures + 1))
}

assert_nonempty() {
  local name="$1"
  local value="$2"

  if [[ -n "$value" ]]; then
    echo "PASS $name"
    return
  fi

  echo "FAIL $name => value was empty"
  failures=$((failures + 1))
}

extract_json_path() {
  local file="$1"
  local expression="$2"
  node -e "const fs=require('fs'); const data=JSON.parse(fs.readFileSync(process.argv[1],'utf8')); const value=(new Function('data', 'return ' + process.argv[2]))(data); process.stdout.write(value === undefined || value === null ? '' : String(value));" "$file" "$expression"
}

unique_email="smoke$(date +%s)@example.com"

HEALTH_CODE="$(curl -sS -o "$TMPDIR/health.json" -w "%{http_code}" "$BASE_URL/api/health")"
assert_status "health" "200" "$HEALTH_CODE" "$(cat "$TMPDIR/health.json")"

curl -sS -c "$TMPDIR/cjar" "$BASE_URL/api/v1/auth/csrf-token" > "$TMPDIR/csrf.json"
CSRF="$(extract_json_path "$TMPDIR/csrf.json" "data.csrf_token")"
assert_nonempty "csrf_token" "$CSRF"

REGISTER_CODE="$(curl -sS -o "$TMPDIR/register.json" -w "%{http_code}" -X POST "$BASE_URL/api/v1/auth/register" \
  -b "$TMPDIR/cjar" -c "$TMPDIR/cjar" \
  -H "x-csrf-token: $CSRF" \
  -H "content-type: application/json" \
  --data "{\"name\":\"Smoke User\",\"email\":\"$unique_email\",\"password\":\"Pass1234!\",\"timezone\":\"Asia/Kolkata\"}")"
assert_status "register" "201" "$REGISTER_CODE" "$(cat "$TMPDIR/register.json")"

LOGIN_CODE="$(curl -sS -o "$TMPDIR/login.json" -w "%{http_code}" -X POST "$BASE_URL/api/v1/auth/login" \
  -b "$TMPDIR/cjar" -c "$TMPDIR/cjar" \
  -H "x-csrf-token: $CSRF" \
  -H "content-type: application/json" \
  --data "{\"email\":\"$unique_email\",\"password\":\"Pass1234!\"}")"
assert_status "login" "200" "$LOGIN_CODE" "$(cat "$TMPDIR/login.json")"

ACCESS_TOKEN="$(extract_json_path "$TMPDIR/login.json" "data.access_token")"
assert_nonempty "access_token" "$ACCESS_TOKEN"
ACTIVE_CSRF="$(awk '$6=="csrf_token"{print $7}' "$TMPDIR/cjar" | tail -n 1)"
assert_nonempty "active_csrf" "$ACTIVE_CSRF"

ME_CODE="$(curl -sS -o "$TMPDIR/me.json" -w "%{http_code}" "$BASE_URL/api/v1/auth/me" \
  -H "authorization: Bearer $ACCESS_TOKEN")"
assert_status "me" "200" "$ME_CODE" "$(cat "$TMPDIR/me.json")"

DAILY_CODE="$(curl -sS -o "$TMPDIR/daily.json" -w "%{http_code}" -X POST "$BASE_URL/api/v1/content/daily" \
  -b "$TMPDIR/cjar" -c "$TMPDIR/cjar" \
  -H "authorization: Bearer $ACCESS_TOKEN" \
  -H "x-csrf-token: $ACTIVE_CSRF" \
  -H "content-type: application/json" \
  --data '{"count":6,"seed":"smoke-seed","tz_offset":-330}')"
assert_status "daily_content" "200" "$DAILY_CODE" "$(cat "$TMPDIR/daily.json")"

FIRST_CONTENT_ID="$(extract_json_path "$TMPDIR/daily.json" "Array.isArray(data) && data[0] ? data[0].content_id : ''")"
DAILY_COUNT="$(extract_json_path "$TMPDIR/daily.json" "Array.isArray(data) ? data.length : 0")"
assert_nonempty "daily_first_content_id" "$FIRST_CONTENT_ID"
assert_nonempty "daily_item_count" "$DAILY_COUNT"

SEARCH_CODE="$(curl -sS -o "$TMPDIR/search.json" -w "%{http_code}" "$BASE_URL/api/v1/content/search?q=confidence&limit=3" \
  -H "authorization: Bearer $ACCESS_TOKEN")"
assert_status "library_search" "200" "$SEARCH_CODE" "$(cat "$TMPDIR/search.json")"

SIMPLIFY_CODE="$(curl -sS -o "$TMPDIR/simplify.json" -w "%{http_code}" -X POST "$BASE_URL/api/v1/content/simplify" \
  -b "$TMPDIR/cjar" -c "$TMPDIR/cjar" \
  -H "authorization: Bearer $ACCESS_TOKEN" \
  -H "x-csrf-token: $ACTIVE_CSRF" \
  -H "content-type: application/json" \
  --data '{"q":"confidence in interviews","count":6,"tz_offset":-330}')"
assert_status "simplify_lesson" "200" "$SIMPLIFY_CODE" "$(cat "$TMPDIR/simplify.json")"

SIMPLIFY_COUNT="$(extract_json_path "$TMPDIR/simplify.json" "Array.isArray(data.items) ? data.items.length : 0")"
assert_nonempty "simplify_item_count" "$SIMPLIFY_COUNT"

MARK_CODE="$(curl -sS -o "$TMPDIR/mark.json" -w "%{http_code}" -X POST "$BASE_URL/api/v1/progress/mark-read" \
  -b "$TMPDIR/cjar" -c "$TMPDIR/cjar" \
  -H "authorization: Bearer $ACCESS_TOKEN" \
  -H "x-csrf-token: $ACTIVE_CSRF" \
  -H "content-type: application/json" \
  --data "{\"content_id\":$FIRST_CONTENT_ID,\"completion_status\":true,\"timezone_offset_minutes\":-330,\"words_read\":250,\"seconds_spent\":105}")"
assert_status "mark_read" "200" "$MARK_CODE" "$(cat "$TMPDIR/mark.json")"

SUMMARY_CODE="$(curl -sS -o "$TMPDIR/summary.json" -w "%{http_code}" "$BASE_URL/api/v1/progress/summary" \
  -H "authorization: Bearer $ACCESS_TOKEN")"
assert_status "progress_summary" "200" "$SUMMARY_CODE" "$(cat "$TMPDIR/summary.json")"

SUMMARY_PARAGRAPHS="$(extract_json_path "$TMPDIR/summary.json" "data.total_paragraphs_read")"
assert_nonempty "summary_total_paragraphs" "$SUMMARY_PARAGRAPHS"

LOGOUT_CODE="$(curl -sS -o "$TMPDIR/logout.json" -w "%{http_code}" -X POST "$BASE_URL/api/v1/auth/logout" \
  -b "$TMPDIR/cjar" -c "$TMPDIR/cjar" \
  -H "x-csrf-token: $ACTIVE_CSRF" \
  -H "content-type: application/json")"
assert_status "logout" "200" "$LOGOUT_CODE" "$(cat "$TMPDIR/logout.json")"

if [[ "$failures" -gt 0 ]]; then
  echo "E2E smoke failed: $failures check(s) failed."
  exit 1
fi

echo "E2E smoke passed."
