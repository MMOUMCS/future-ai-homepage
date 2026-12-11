#!/usr/bin/env bash
# 지정한 이미지 태그로 배포한다. GitHub Actions(deploy.yml)가 SSH로 실행하며, 서버에서 직접 실행해도 된다.
#
#   scripts/ops/deploy.sh sha-1a2b3c4     # 해당 커밋 이미지로 배포
#   scripts/ops/deploy.sh sha-0f9e8d7     # 되돌리기도 같은 명령 (이전 태그는 .deploy-history 참고)
#
# 순서: 이미지 받기 → (DB가 이미 있으면) 배포 직전 백업 → .env의 IMAGE_TAG 변경 → 재시작 → 헬스 체크
# 이미지를 받으려면 미리 docker login ghcr.io 가 되어 있어야 한다 (패키지가 public이면 필요 없음).

source "$(dirname "${BASH_SOURCE[0]}")/lib.sh"
require_env_file

tag="${1:-}"
[[ "$tag" =~ ^[A-Za-z0-9_][A-Za-z0-9_.-]{0,127}$ ]] || die "사용법: $0 <이미지 태그>  (예: sha-1a2b3c4)"

previous="$(env_value IMAGE_TAG "")"
log "배포 시작: ${previous:-없음} → $tag"

log "이미지 받기"
IMAGE_TAG="$tag" compose pull --quiet backend frontend

if compose ps --status running -q db | grep -q .; then
    log "배포 직전 백업"
    "$OPS_ROOT/scripts/ops/backup.sh" pre-deploy
else
    log "실행 중인 DB가 없어 배포 직전 백업을 건너뜁니다 (첫 배포)."
fi

set_env_value IMAGE_TAG "$tag"
compose up -d --remove-orphans

if ! wait_healthy backend 300 || ! wait_healthy frontend 120; then
    log "배포 실패: $tag" >&2
    [[ -n "$previous" ]] && log "이전 버전으로 되돌리려면: scripts/ops/deploy.sh $previous" >&2
    log "DB 마이그레이션까지 되돌려야 하면 배포 직전 백업으로 복원: scripts/ops/restore.sh <BACKUP_DIR>/<...-pre-deploy>" >&2
    exit 1
fi

# Nginx 설정 파일이 바뀌었으면 nginx를 다시 시작한다 (설정은 시작할 때 템플릿에서 만들어지므로)
nginx_sum="$(find nginx/prod -type f -print0 | sort -z | xargs -0 sha256sum | sha256sum | cut -d' ' -f1)"
if [[ "$(cat .nginx-config.sha256 2>/dev/null || true)" != "$nginx_sum" ]]; then
    log "Nginx 설정이 바뀌어 nginx를 다시 시작합니다."
    compose restart nginx
    wait_healthy nginx 60 || die "nginx가 시작되지 않았습니다."
    printf '%s\n' "$nginx_sum" > .nginx-config.sha256
fi

printf '%s\t%s\t%s\n' "$(date -Iseconds)" "$tag" "${previous:-}" >> .deploy-history
docker image prune -f > /dev/null || true
log "배포 완료: $tag"
