# 0008: Docker and local run

- Status: Accepted

## Context

Developers must get a working system quickly on any machine with Docker, and also be able to
run the backend and frontend natively for fast feedback.

## Decision

- `docker-compose.yml` runs `postgres` (16, health-checked, bound to 127.0.0.1), `backend` (waits for a healthy
  database) and `frontend` (nginx serving the build and proxying `/rest-api` to the backend).
- Ports: frontend 3000, backend 8080, Postgres 5432.
- Images: the backend builds on a JDK 17 image and runs on a JRE 17 image as a non-root user; the frontend builds
  on Node with Yarn and runs on nginx.
- Credentials come from `.env` (copied from `.env.example`) with throwaway local defaults.
- Dev mode: `./scripts/up.sh --db-only`, then `./gradlew bootRun` and `yarn dev:server`. The webpack dev server
  proxies `/rest-api` to `localhost:8080`.

## Consequences

- One command starts the full system; cold start from built images is short.
- Production concerns (TLS, secrets management, scaling) are out of scope.
