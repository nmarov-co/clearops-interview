#!/usr/bin/env bash
# Runs every quality gate. Must pass before work is considered done.
set -euo pipefail
cd "$(dirname "$0")/.."

start=$SECONDS
step() {
	echo
	echo "==> $1 ($((SECONDS - start))s)"
}

step "Backend: detekt and tests"
./scripts/test-backend.sh

step "Frontend: eslint, stylelint, types and tests"
./scripts/test-frontend.sh

step "Frontend: production build"
(cd frontend && yarn prd:build > /dev/null)

step "End-to-end tests"
./scripts/e2e.sh

echo
echo "All checks passed in $((SECONDS - start))s."
