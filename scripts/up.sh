#!/usr/bin/env bash
# Starts the local stack and waits until every service is healthy.
# Usage: ./scripts/up.sh [--db-only]
set -euo pipefail
cd "$(dirname "$0")/.."

if [[ "${1:-}" == "--db-only" ]]; then
	docker compose up -d --wait postgres
	echo "PostgreSQL is ready on 127.0.0.1:${POSTGRES_PORT:-5432}."
	echo "Next: (cd backend && ./gradlew bootRun) and (cd frontend && yarn dev:server)"
	exit 0
fi

docker compose up -d --build --wait
echo "Frontend: http://localhost:${FRONTEND_PORT:-3000}"
echo "Backend:  http://localhost:${BACKEND_PORT:-8080}/rest-api/parts"
echo "API docs: http://localhost:${BACKEND_PORT:-8080}/swagger-ui.html"
