#!/usr/bin/env bash
# Starts a new version, and goes back to the previous one if it doesn't work.
# GitHub runs this on the server: deploy.sh ghcr.io/owner/name:commit
set -euo pipefail
cd "$(dirname "$0")"

image=${1:-}
if [[ ! $image =~ ^ghcr\.io/[a-z0-9._/-]+:[a-f0-9]{40}$ ]]; then
  echo "Usage: deploy.sh ghcr.io/owner/name:<commit>" >&2
  exit 1
fi
[ -f .env ] || { echo "Missing $PWD/.env. Run setup-server.sh first." >&2; exit 1; }

docker pull "$image"

had_previous=false
if docker image inspect autoverse:current > /dev/null 2>&1; then
  docker tag autoverse:current autoverse:previous
  had_previous=true
fi

go_back() {
  trap - ERR
  echo "The new version failed. Its last messages:" >&2
  docker compose logs --tail 40 app >&2 || true
  if $had_previous; then
    docker tag autoverse:previous autoverse:current
    docker compose up -d --wait --wait-timeout 120 && echo "The previous version is running again." >&2
  else
    docker compose stop app || true
    docker image rm autoverse:current || true
  fi
  exit 1
}
trap go_back ERR

docker tag "$image" autoverse:current
# Database updates are not undone by going back, so they must also work with the previous version.
docker compose run --rm -T app node_modules/.bin/prisma migrate deploy
docker compose run --rm -T app node prisma/seed.js
docker compose up -d --wait --wait-timeout 120
trap - ERR

# Apply changes to the Caddyfile. If it has a mistake, Caddy keeps the old settings and this reports it.
sleep 2
docker compose exec -T caddy caddy reload --config /etc/caddy/Caddyfile

docker image rm "$image" > /dev/null
docker image prune -f > /dev/null
echo "Now running $image"
