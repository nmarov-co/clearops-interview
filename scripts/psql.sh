#!/usr/bin/env bash
# Opens psql inside the PostgreSQL container, so no local psql client is needed. Needs the stack from ./scripts/up.sh.
#   ./scripts/psql.sh                         interactive session (quit with \q)
#   ./scripts/psql.sh -c "select * from part limit 5"
#   ./scripts/psql.sh -f query.sql            run a file from the repository root
set -euo pipefail
cd "$(dirname "$0")/.."

docker compose up -d --wait postgres >/dev/null 2>&1 || {
	echo "Could not start PostgreSQL. Is Docker running? Try ./scripts/up.sh" >&2
	exit 1
}
tty_flag=()
[[ -t 0 && -t 1 ]] || tty_flag=(-T)
args=("$@")
if [[ "${1:-}" == "-f" && -n "${2:-}" ]]; then
	# the container cannot see the host file, so feed it through stdin
	docker compose exec -T postgres sh -c 'psql -v ON_ERROR_STOP=1 -U "$POSTGRES_USER" -d "$POSTGRES_DB"' <"$2"
	exit
fi
exec docker compose exec "${tty_flag[@]}" postgres sh -c 'psql -U "$POSTGRES_USER" -d "$POSTGRES_DB" "$@"' sh "${args[@]}"
