#!/usr/bin/env bash
# Prepares a new Ubuntu 24.04 server. Run once, as the "ubuntu" user, from the folder with these files.
# Running it again is safe: it keeps an existing .env.
set -euo pipefail

target=${TARGET:-/opt/autoverse}
here=$(cd "$(dirname "$0")" && pwd)

sudo apt-get update
sudo apt-get install -y docker.io docker-compose-v2 openssl
sudo systemctl enable --now docker
sudo usermod -aG docker "$USER"
sudo install -d -o "$USER" -g "$(id -gn)" "$target"

if [ ! -e "$target/.env" ]; then
  (umask 077 && sed "s/GENERATE_ME/$(openssl rand -hex 32)/" "$here/env.example" > "$target/.env")
  echo "Created $target/.env"
fi

echo "Done. Next: fill in $target/.env, then sign out and in again so Docker works without sudo."
