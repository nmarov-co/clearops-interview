#!/usr/bin/env bash
# Runs detekt and the backend tests (unit and Testcontainers integration tests; needs Docker).
set -euo pipefail
cd "$(dirname "$0")/../backend"

./gradlew --no-daemon detekt test
echo "Backend checks passed. Coverage: backend/build/reports/jacoco/test/jacocoTestReport.xml"
