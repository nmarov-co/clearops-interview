#!/usr/bin/env bash
# Runs the Playwright end-to-end tests against the Docker stack, starting it first if needed.
# Set E2E_BASE_URL to test another running instance (for example the dev server).
set -euo pipefail
cd "$(dirname "$0")/.."

if [[ -z "${E2E_BASE_URL:-}" ]]; then
	./scripts/up.sh
fi

cd e2e
yarn install --frozen-lockfile --silent
yarn playwright install chromium
yarn test
