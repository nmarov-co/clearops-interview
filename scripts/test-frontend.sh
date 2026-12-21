#!/usr/bin/env bash
# Runs the frontend quality gates: ESLint, Stylelint, TypeScript type check and Jest.
set -euo pipefail
cd "$(dirname "$0")/../frontend"

yarn install --frozen-lockfile --silent
yarn eslint
yarn stylelint
yarn build:types
yarn test
echo "Frontend checks passed."
