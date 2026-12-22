#!/usr/bin/env bash
# Run the checks that CI runs. Pass --ui to also run Playwright UI checks.
set -euo pipefail
cd "$(dirname "$0")/.."

python3 scripts/generate_v2_manifest.py --check
python3 scripts/check_scores.py
python3 scripts/check_agents.py

for f in assets/js/compat.js assets/js/boot-cache.js assets/js/boot-theme.js assets/js/v2-ui.js assets/js/v2-cache.js assets/js/score-format.js assets/js/script.js assets/player/*.js assets/vendor/smplr/index.legacy.js admin/admin.js; do
  node --check "$f"
done

node tests/score_bundle_test.js

if [ "${1:-}" = "--ui" ]; then
  PORT="${PORT:-8080}"
  python3 tests/serve.py "$PORT" &
  server=$!
  trap 'kill "$server" 2>/dev/null || true' EXIT
  for _ in $(seq 1 50); do
    if curl -sf "http://127.0.0.1:${PORT}/" >/dev/null; then break; fi
    if ! kill -0 "$server" 2>/dev/null; then
      echo "ERROR: tests/serve.py failed to start on port ${PORT}" >&2
      exit 1
    fi
    sleep 0.2
  done
  if ! curl -sf "http://127.0.0.1:${PORT}/" >/dev/null; then
    echo "ERROR: tests/serve.py not ready on port ${PORT}" >&2
    exit 1
  fi
  python3 tests/ui_check.py "http://127.0.0.1:${PORT}/"
  python3 tests/admin_crop_check.py "http://127.0.0.1:${PORT}/"
fi

echo "OK: verify passed"
