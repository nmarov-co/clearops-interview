#!/usr/bin/env bash
# One-time setup after the dev container is created: warms caches and installs tools.
# No secrets are configured here; export your AI provider key in a terminal when you need it.
set -euo pipefail
cd "$(dirname "$0")/.."

echo "==> Gradle warm-up"
(cd backend && ./gradlew --no-daemon --quiet dependencies > /dev/null)

echo "==> Frontend dependencies"
(cd frontend && yarn install --frozen-lockfile --non-interactive)

echo "==> e2e dependencies and Playwright Chromium"
(cd e2e && yarn install --frozen-lockfile --non-interactive && yarn playwright install --with-deps chromium)

echo "==> Waiting for Docker"
for _ in $(seq 1 30); do
	docker info > /dev/null 2>&1 && break
	sleep 2
done
docker pull postgres:16-alpine

echo "==> Claude Code CLI"
npm install -g @anthropic-ai/claude-code@latest

echo "Dev container ready. Start with: ./scripts/up.sh"
