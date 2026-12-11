#!/usr/bin/env bash
# 운영 스크립트 공통 함수. 다른 스크립트가 source 해서 쓴다.
# 배포 폴더(docker-compose.prod.yml과 .env가 있는 곳)를 기준으로 동작한다.

set -euo pipefail

OPS_ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/../.." && pwd)"
cd "$OPS_ROOT"

COMPOSE_FILE="${COMPOSE_FILE:-docker-compose.prod.yml}"
ENV_FILE="${ENV_FILE:-.env}"

log() { printf '[%s] %s\n' "$(date '+%Y-%m-%d %H:%M:%S')" "$*"; }
die() { log "오류: $*" >&2; exit 1; }

compose() { docker compose -f "$COMPOSE_FILE" --env-file "$ENV_FILE" "$@"; }

# .env에서 값 하나를 읽는다 (source 하지 않아 특수문자가 있어도 안전). 없으면 두 번째 인자를 기본값으로 쓴다.
env_value() {
    local key="$1" default="${2:-}" line value
    line="$(grep -E "^${key}=" "$ENV_FILE" 2>/dev/null | tail -n 1 || true)"
    if [[ -z "$line" ]]; then
        printf '%s' "$default"
        return
    fi
    value="${line#*=}"
    value="${value%\"}"; value="${value#\"}"
    value="${value%\'}"; value="${value#\'}"
    if [[ -z "$value" ]]; then
        printf '%s' "$default"
    else
        printf '%s' "$value"
    fi
}

# .env의 값 하나를 바꾸거나 추가한다.
set_env_value() {
    local key="$1" value="$2" tmp
    tmp="$(mktemp "${ENV_FILE}.XXXXXX")"
    if grep -qE "^${key}=" "$ENV_FILE"; then
        awk -v k="$key" -v v="$value" 'BEGIN { FS = OFS = "=" } $1 == k { print k "=" v; next } { print }' "$ENV_FILE" > "$tmp"
    else
        cat "$ENV_FILE" > "$tmp"
        printf '%s=%s\n' "$key" "$value" >> "$tmp"
    fi
    chmod --reference="$ENV_FILE" "$tmp" 2>/dev/null || chmod 600 "$tmp"
    mv "$tmp" "$ENV_FILE"
}

require_env_file() {
    [[ -f "$ENV_FILE" ]] || die "$OPS_ROOT/$ENV_FILE 이 없습니다. .env.production.example을 복사해 값을 채우세요."
}

# 컨테이너 헬스 상태가 healthy가 될 때까지 기다린다.
wait_healthy() {
    local service="$1" timeout="${2:-180}" waited=0 id status
    while (( waited < timeout )); do
        id="$(compose ps -q "$service" || true)"
        if [[ -n "$id" ]]; then
            # 헬스 체크가 있는 서비스는 healthy, 없는 서비스는 running이면 준비된 것으로 본다
            status="$(docker inspect -f '{{if .State.Health}}{{.State.Health.Status}}{{else if .Config.Healthcheck}}starting{{else}}{{.State.Status}}{{end}}' "$id" 2>/dev/null || true)"
            case "$status" in
                healthy|running) return 0 ;;
                unhealthy|exited|dead) break ;;
            esac
        fi
        sleep 5
        waited=$((waited + 5))
    done
    log "$service 상태: ${status:-알 수 없음}. 최근 로그:" >&2
    compose logs --tail 50 "$service" >&2 || true
    return 1
}
