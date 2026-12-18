#!/bin/zsh
set -euo pipefail

APK_PATH="$(cd "$(dirname "$0")/.." && pwd)/android/app/build/outputs/apk/debug/app-debug.apk"

if [[ ! -f "$APK_PATH" ]]; then
  echo "APK not found at: $APK_PATH" >&2
  echo "Run: npm run apk:debug" >&2
  exit 1
fi

if ! command -v adb >/dev/null 2>&1; then
  echo "adb is not installed or not in PATH." >&2
  exit 1
fi

DEVICE_COUNT="$(adb devices | awk 'NR>1 && $2==\"device\" {count++} END {print count+0}')"

if [[ "$DEVICE_COUNT" -lt 1 ]]; then
  echo "No Android device detected. Connect a phone with USB debugging enabled." >&2
  exit 1
fi

adb install -r "$APK_PATH"
echo "Installed StoryFlow debug APK: $APK_PATH"
