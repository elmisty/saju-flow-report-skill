#!/usr/bin/env bash
set -euo pipefail

SCRIPT_DIR="$(cd -- "$(dirname -- "${BASH_SOURCE[0]}")" && pwd)"
cd "$SCRIPT_DIR"

if [[ ! -f .env && -f .env.example ]]; then
  cp .env.example .env
  echo "Created .env from .env.example."
fi

HOST_PORT_VALUE="18080"
if [[ -f .env ]]; then
  configured_port="$(awk -F= '$1 ~ /^[[:space:]]*HOST_PORT[[:space:]]*$/ {gsub(/[[:space:]]/, "", $2); print $2}' .env | tail -n 1)"
  if [[ "$configured_port" =~ ^[0-9]+$ ]]; then
    HOST_PORT_VALUE="$configured_port"
  fi
fi

docker compose up -d --build

health_url="http://localhost:${HOST_PORT_VALUE}/api/health"
for _ in $(seq 1 30); do
  if curl --fail --silent "$health_url" >/dev/null 2>&1; then
    echo "Saju Flow Report is running at http://localhost:${HOST_PORT_VALUE}/"
    exit 0
  fi
  sleep 1
done

echo "The server did not become healthy within 30 seconds." >&2
exit 1
