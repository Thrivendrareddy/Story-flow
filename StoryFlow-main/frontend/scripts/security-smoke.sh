#!/usr/bin/env bash
set -euo pipefail

PORT="${PORT:-3100}"
BASE_URL="${BASE_URL:-http://127.0.0.1:${PORT}}"
START_SERVER="${START_SERVER:-1}"
HEALTH_PATH="/api/health"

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
  RUNTIME_PUBLIC_APP_URL="${PUBLIC_APP_URL:-$BASE_URL}"
  (
    cd "$ROOT_DIR"
    PUBLIC_APP_URL="$RUNTIME_PUBLIC_APP_URL" npm run build >/tmp/storyflow_security_smoke_build.log 2>&1
    PUBLIC_APP_URL="$RUNTIME_PUBLIC_APP_URL" ALLOW_INSECURE_LOCAL_COOKIES=true npm run start -- --hostname 127.0.0.1 --port "$PORT"
  ) >/tmp/storyflow_security_smoke_server.log 2>&1 &
  SERVER_PID="$!"

  ready=0
  for _ in $(seq 1 30); do
    if curl -sS "${BASE_URL}${HEALTH_PATH}" >/dev/null 2>&1; then
      ready=1
      break
    fi
    sleep 1
  done

  if [[ "$ready" -ne 1 ]]; then
    echo "Security smoke: server failed to start."
    if [[ -f /tmp/storyflow_security_smoke_build.log ]]; then
      echo "---- build log ----"
      cat /tmp/storyflow_security_smoke_build.log
    fi
    echo "---- server log ----"
    cat /tmp/storyflow_security_smoke_server.log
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

assert_min_bytes() {
  local name="$1"
  local minimum="$2"
  local actual="$3"

  if (( actual >= minimum )); then
    echo "PASS $name => ${actual}B"
    return
  fi

  echo "FAIL $name => expected >= ${minimum}B got ${actual}B"
  failures=$((failures + 1))
}

extract_json_field() {
  local file="$1"
  local field="$2"
  node -e "const fs=require('fs'); const json=JSON.parse(fs.readFileSync(process.argv[1], 'utf8')); process.stdout.write(String(json[process.argv[2]] ?? ''));" "$file" "$field"
}

# T0 OG image endpoint smoke.
T0_CODE="$(curl -sS -o "$TMPDIR/t0_og.bin" -w "%{http_code}" "$BASE_URL/opengraph-image")"
assert_status "opengraph_endpoint" "200" "$T0_CODE" "binary"
T0_BYTES="$(wc -c < "$TMPDIR/t0_og.bin" | tr -d ' ')"
assert_min_bytes "opengraph_nonempty" 1000 "$T0_BYTES"

# T1 Missing CSRF.
T1_CODE="$(curl -sS -o "$TMPDIR/t1.json" -w "%{http_code}" -X POST "$BASE_URL/api/v1/auth/register" \
  -H "content-type: application/json" \
  --data "{\"name\":\"Test User\",\"email\":\"nocsrf$(date +%s)@example.com\",\"password\":\"Pass1234!\"}")"
assert_status "missing_csrf" "403" "$T1_CODE" "$(cat "$TMPDIR/t1.json")"

# T2 Cross-site Origin blocked.
T2_CODE="$(curl -sS -o "$TMPDIR/t2.json" -w "%{http_code}" -X POST "$BASE_URL/api/v1/auth/register" \
  -H "content-type: application/json" \
  -H "origin: https://evil.example" \
  --data "{\"name\":\"Test User\",\"email\":\"cross$(date +%s)@example.com\",\"password\":\"Pass1234!\"}")"
assert_status "cross_site_origin" "403" "$T2_CODE" "$(cat "$TMPDIR/t2.json")"

# CSRF bootstrap.
curl -sS -c "$TMPDIR/cjar" "$BASE_URL/api/v1/auth/csrf-token" > "$TMPDIR/csrf.json"
CSRF="$(extract_json_field "$TMPDIR/csrf.json" "csrf_token")"

# T3 Content-Type enforcement.
T3_CODE="$(curl -sS -o "$TMPDIR/t3.json" -w "%{http_code}" -X POST "$BASE_URL/api/v1/auth/register" \
  -b "$TMPDIR/cjar" -c "$TMPDIR/cjar" \
  -H "x-csrf-token: $CSRF" \
  -H "content-type: text/plain" \
  --data "not-json")"
assert_status "content_type_enforced" "415" "$T3_CODE" "$(cat "$TMPDIR/t3.json")"

# T4 Body-size cap.
node -e "const fs=require('fs'); const big='a'.repeat(9000); const email='large'+Date.now()+'@example.com'; fs.writeFileSync(process.argv[1], JSON.stringify({name:'Large User', email, password:'Pass1234!', bio:big}));" "$TMPDIR/large.json"
T4_CODE="$(curl -sS -o "$TMPDIR/t4.json" -w "%{http_code}" -X POST "$BASE_URL/api/v1/auth/register" \
  -b "$TMPDIR/cjar" -c "$TMPDIR/cjar" \
  -H "x-csrf-token: $CSRF" \
  -H "content-type: application/json" \
  --data-binary @"$TMPDIR/large.json")"
assert_status "body_size_limit" "413" "$T4_CODE" "$(cat "$TMPDIR/t4.json")"

# Session revocation flow.
curl -sS -c "$TMPDIR/user_cjar" "$BASE_URL/api/v1/auth/csrf-token" > "$TMPDIR/user_csrf.json"
USER_CSRF="$(extract_json_field "$TMPDIR/user_csrf.json" "csrf_token")"
EMAIL="secureflow$(date +%s)@example.com"

REG_CODE="$(curl -sS -o "$TMPDIR/register.json" -w "%{http_code}" -X POST "$BASE_URL/api/v1/auth/register" \
  -b "$TMPDIR/user_cjar" -c "$TMPDIR/user_cjar" \
  -H "x-csrf-token: $USER_CSRF" \
  -H "content-type: application/json" \
  --data "{\"name\":\"Security User\",\"email\":\"$EMAIL\",\"password\":\"Pass1234!\"}")"
assert_status "register_for_revocation" "201" "$REG_CODE" "$(cat "$TMPDIR/register.json")"

LOGIN_CODE="$(curl -sS -o "$TMPDIR/login.json" -w "%{http_code}" -X POST "$BASE_URL/api/v1/auth/login" \
  -b "$TMPDIR/user_cjar" -c "$TMPDIR/user_cjar" \
  -H "x-csrf-token: $USER_CSRF" \
  -H "content-type: application/json" \
  --data "{\"email\":\"$EMAIL\",\"password\":\"Pass1234!\"}")"
assert_status "login_for_revocation" "200" "$LOGIN_CODE" "$(cat "$TMPDIR/login.json")"

ACCESS_TOKEN="$(extract_json_field "$TMPDIR/login.json" "access_token")"
OLD_REFRESH="$(awk '$6=="refresh_token"{print $7}' "$TMPDIR/user_cjar" | tail -n 1)"
OLD_CSRF="$(awk '$6=="csrf_token"{print $7}' "$TMPDIR/user_cjar" | tail -n 1)"

ME_BEFORE_CODE="$(curl -sS -o "$TMPDIR/me_before.json" -w "%{http_code}" "$BASE_URL/api/v1/auth/me" \
  -H "authorization: Bearer $ACCESS_TOKEN")"
assert_status "me_before_logout" "200" "$ME_BEFORE_CODE" "$(cat "$TMPDIR/me_before.json")"

# Refresh-token rotation + replay defense.
REFRESH_ROTATE_CODE="$(curl -sS -o "$TMPDIR/refresh_rotate.json" -w "%{http_code}" -X POST "$BASE_URL/api/v1/auth/refresh" \
  -b "$TMPDIR/user_cjar" -c "$TMPDIR/user_cjar" \
  -H "x-csrf-token: $OLD_CSRF" \
  -H "content-type: application/json")"
assert_status "refresh_rotation" "200" "$REFRESH_ROTATE_CODE" "$(cat "$TMPDIR/refresh_rotate.json")"

REFRESH_REPLAY_CODE="$(curl -sS -o "$TMPDIR/refresh_replay.json" -w "%{http_code}" -X POST "$BASE_URL/api/v1/auth/refresh" \
  -H "x-csrf-token: $OLD_CSRF" \
  -H "cookie: refresh_token=$OLD_REFRESH; csrf_token=$OLD_CSRF" \
  -H "content-type: application/json")"
assert_status "refresh_replay_blocked" "401" "$REFRESH_REPLAY_CODE" "$(cat "$TMPDIR/refresh_replay.json")"

ACTIVE_CSRF="$(awk '$6=="csrf_token"{print $7}' "$TMPDIR/user_cjar" | tail -n 1)"

LOGOUT_CODE="$(curl -sS -o "$TMPDIR/logout.json" -w "%{http_code}" -X POST "$BASE_URL/api/v1/auth/logout" \
  -b "$TMPDIR/user_cjar" -c "$TMPDIR/user_cjar" \
  -H "x-csrf-token: $ACTIVE_CSRF" \
  -H "content-type: application/json")"
assert_status "logout" "200" "$LOGOUT_CODE" "$(cat "$TMPDIR/logout.json")"

ME_AFTER_CODE="$(curl -sS -o "$TMPDIR/me_after.json" -w "%{http_code}" "$BASE_URL/api/v1/auth/me" \
  -H "authorization: Bearer $ACCESS_TOKEN")"
assert_status "me_after_logout_old_access" "401" "$ME_AFTER_CODE" "$(cat "$TMPDIR/me_after.json")"

REFRESH_AFTER_CODE="$(curl -sS -o "$TMPDIR/refresh_after.json" -w "%{http_code}" -X POST "$BASE_URL/api/v1/auth/refresh" \
  -H "x-csrf-token: $OLD_CSRF" \
  -H "cookie: refresh_token=$OLD_REFRESH; csrf_token=$OLD_CSRF" \
  -H "content-type: application/json")"
assert_status "stolen_refresh_after_logout" "401" "$REFRESH_AFTER_CODE" "$(cat "$TMPDIR/refresh_after.json")"

if [[ "$failures" -gt 0 ]]; then
  echo "Security smoke failed: $failures test(s) failed."
  exit 1
fi

echo "Security smoke passed."
