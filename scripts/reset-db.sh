#!/usr/bin/env bash
# Recreates the database schema so Flyway applies the migrations and the demo seed again (with current dates).
set -euo pipefail
cd "$(dirname "$0")/.."

docker compose up -d --wait postgres
docker compose exec -T postgres sh -c \
	'psql -v ON_ERROR_STOP=1 -q -U "$POSTGRES_USER" -d "$POSTGRES_DB" -c "DROP SCHEMA public CASCADE; CREATE SCHEMA public;"'
echo "Schema dropped and recreated."

if [[ -n "$(docker compose ps --status running --quiet backend)" ]]; then
	docker compose restart backend
	docker compose up -d --wait backend
	echo "Backend restarted; migrations and seed data applied."
else
	echo "Start the backend (./scripts/up.sh or ./gradlew bootRun) to apply migrations and seed data."
fi
