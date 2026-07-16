#!/usr/bin/env bash
# Quick sanity-check runner: boots dependencies (if using docker-compose),
# waits for Postgres/Redis, runs migrations, seeds pricing, and executes the
# smoke test suite.
set -e

echo "==> Starting Postgres & Redis (docker-compose)..."
docker compose up -d postgres redis

echo "==> Waiting for Postgres to be ready..."
until docker compose exec -T postgres pg_isready -U postgres > /dev/null 2>&1; do
  sleep 1
done

echo "==> Running migrations..."
npm run migrate

echo "==> Seeding pricing table..."
npm run seed

echo "==> Running sanity tests..."
npm test

echo "==> Sanity check complete."
