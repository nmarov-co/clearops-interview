#!/usr/bin/env bash
# Stops the local stack. The database volume is kept; use reset-db.sh for fresh data.
set -euo pipefail
cd "$(dirname "$0")/.."

docker compose down
