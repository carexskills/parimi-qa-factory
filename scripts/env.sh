#!/usr/bin/env bash
set -euo pipefail

usage() {
  echo "Usage: scripts/env.sh {up|down|reset|status} {local|preview|int|uat|prod-sim}" >&2
  exit 2
}

[[ $# -eq 2 ]] || usage
action=$1
environment=$2
case "$environment" in
  local|preview|int|uat|prod-sim) ;;
  *) usage ;;
esac
case "$action" in
  up|down|reset|status) ;;
  *) usage ;;
esac

root=$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)
env_file="$root/environments/$environment.env"
secrets_file="$root/environments/$environment.secrets.env"
compose_file="$root/environments/compose.yml"
compose=(docker compose --env-file "$env_file")
if [[ -f "$secrets_file" ]]; then
  compose+=(--env-file "$secrets_file")
fi
compose+=(-f "$compose_file" -p "parimi-$environment")

wait_for_health() {
  local port url attempt
  port=$(sed -n 's/^HOST_PORT=//p' "$env_file")
  url="http://127.0.0.1:${port}/api/health"
  for ((attempt=1; attempt<=60; attempt++)); do
    if node -e 'fetch(process.argv[1]).then(r=>process.exit(r.ok?0:1)).catch(()=>process.exit(1))' "$url"; then
      echo "$environment is healthy at $url"
      return 0
    fi
    sleep 2
  done
  echo "Timed out waiting for $url" >&2
  "${compose[@]}" logs --no-color app >&2
  return 1
}

# Private GHCR images need an authenticated pull; the Docker Hub course image
# does not. Login only when the pinned image is on ghcr.io and a token exists.
app_image=$(sed -n 's/^APP_IMAGE=//p' "$env_file")
if [[ "$action" == "up" && "$app_image" == ghcr.io/* ]]; then
  ghcr_token=${GH_TOKEN:-${GH_PR_TOKEN:-}}
  if [[ -n "$ghcr_token" ]]; then
    printf '%s' "$ghcr_token" | docker login ghcr.io -u token --password-stdin >/dev/null
  else
    echo "APP_IMAGE is on ghcr.io but no GH_TOKEN/GH_PR_TOKEN is set; the pull will fail." >&2
    exit 1
  fi
fi

case "$action" in
  up)
    "${compose[@]}" up -d
    wait_for_health
    ;;
  reset)
    # Idempotent reset: fresh volume, then seed v1 (the image seeds an empty volume).
    "${compose[@]}" down -v
    "${compose[@]}" up -d
    wait_for_health
    ;;
  down)
    "${compose[@]}" down
    ;;
  status)
    "${compose[@]}" ps
    ;;
esac
