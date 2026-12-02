#!/bin/bash
# Deploy the current main commit to the Hong Kong static edge.
# Runs on the Chicago origin after `git pull`; the edge is a separate
# read-only checkout of the same public repo.
set -euo pipefail

EDGE_HOST="${EDGE_HOST:-45.125.16.205}"
EDGE_USER="${EDGE_USER:-root}"
EDGE_KEY="${EDGE_KEY:-/root/.ssh/kcan-edge}"
SHA="$(git -C /var/www/vita-plan-v2 rev-parse HEAD)"
SSH_OPTS=(-i "$EDGE_KEY" -o BatchMode=yes -o StrictHostKeyChecking=accept-new \
  -o ServerAliveInterval=15 -o ServerAliveCountMax=3)

deployed=0
for attempt in 1 2 3; do
  if ssh "${SSH_OPTS[@]}" "$EDGE_USER@$EDGE_HOST" \
    "set -e; cd /var/www/vita-plan-v2; git fetch --depth 1 origin '$SHA'; git reset --hard '$SHA'; chown -R www-data:www-data /var/www/vita-plan-v2; echo EDGE_DEPLOY_OK $SHA"; then
    deployed=1
    break
  fi
  echo "edge deploy attempt $attempt failed; retrying..." >&2
  sleep 5
done
[ "$deployed" = 1 ] || { echo "EDGE_DEPLOY_FAILED" >&2; exit 1; }

# /piano is a standalone static app outside the main repo; keep it in sync too.
# It must not fail the main site deploy if the separate rsync connection drops.
piano_synced=0
for attempt in 1 2 3; do
  if rsync -az --delete --chown=www-data:www-data \
    -e "ssh ${SSH_OPTS[*]}" \
    /var/www/piano/ "$EDGE_USER@$EDGE_HOST:/var/www/piano/"; then
    piano_synced=1
    break
  fi
  echo "/piano sync attempt $attempt failed; retrying..." >&2
  sleep 5
done
[ "$piano_synced" = 1 ] || echo "WARN: /piano sync failed; main site deploy continues" >&2

# Smoke test the edge from the edge itself: validates nginx + deployed files
# without depending on the origin→HK network, which is slow/flaky for the
# 1.6 MB soundfont. Public reachability is monitored separately.
smoked=0
for attempt in 1 2 3; do
  if ssh "${SSH_OPTS[@]}" "$EDGE_USER@$EDGE_HOST" \
    "curl -fsS --max-time 30 --resolve kcan.cc:443:127.0.0.1 https://kcan.cc/ >/dev/null && \
     curl -fsS --max-time 60 --resolve kcan.cc:443:127.0.0.1 https://kcan.cc/soundfonts/MusyngKite/church_organ-mp3.js >/dev/null"; then
    smoked=1
    break
  fi
  echo "edge smoke attempt $attempt failed; retrying..." >&2
  sleep 5
done
[ "$smoked" = 1 ] || { echo "EDGE_SMOKE_FAILED" >&2; exit 1; }
echo EDGE_SMOKE_OK
