#!/usr/bin/env bash
# backup.sh로 만든 백업에서 DB와 업로드 이미지를 복원한다. 지금 있는 DB와 이미지는 모두 백업 시점으로 바뀐다.
#
#   scripts/ops/restore.sh /var/backups/futureai/20261201-030000
#   scripts/ops/restore.sh /var/backups/futureai/20261201-030000 --yes   # 확인 질문 없이
#
# 순서
#   1. SHA256SUMS로 파일이 깨지지 않았는지 확인
#   2. 복원 직전 상태를 꼬리표 before-restore로 한 번 더 백업 (되돌릴 수 있게)
#   3. 서비스(nginx, frontend, backend) 중지 → DB를 지우고 다시 만든 뒤 덤프 복원 → 이미지 볼륨 비우고 풀기
#   4. 서비스 다시 시작, 백엔드 헬스 체크
#
# 백업 시점보다 새 이미지 태그로 복원하면 Flyway가 새 마이그레이션을 다시 적용한다. 그 반대(새 DB → 옛 이미지)는 안 되므로
# 이미지 태그는 manifest.txt의 image_tag 이상이어야 한다.

source "$(dirname "${BASH_SOURCE[0]}")/lib.sh"
require_env_file

src="${1:-}"
assume_yes="${2:-}"
[[ -n "$src" ]] || die "사용법: $0 <백업 폴더> [--yes]"
src="$(cd "$src" 2>/dev/null && pwd)" || die "백업 폴더가 없습니다: ${1}"
[[ -f "$src/db.dump" && -f "$src/uploads.tar.gz" && -f "$src/SHA256SUMS" ]] || die "$src 에 db.dump, uploads.tar.gz, SHA256SUMS가 모두 있어야 합니다."
UPLOADS_VOLUME="${UPLOADS_VOLUME:-futureai-prod-uploads}"

log "파일 무결성 확인"
(cd "$src" && sha256sum --check --quiet SHA256SUMS) || die "체크섬이 맞지 않습니다. 다른 백업을 쓰세요."
[[ -f "$src/manifest.txt" ]] && sed 's/^/  /' "$src/manifest.txt"

if [[ "$assume_yes" != "--yes" ]]; then
    read -r -p "지금 DB와 이미지를 $src 시점으로 덮어씁니다. 계속하려면 restore 를 입력하세요: " answer
    [[ "$answer" == "restore" ]] || die "취소했습니다."
fi

log "복원 전 현재 상태 백업"
"$OPS_ROOT/scripts/ops/backup.sh" before-restore

log "서비스 중지 (db는 유지)"
compose stop nginx frontend backend

log "DB 복원"
compose exec -T db sh -c 'dropdb -U "$POSTGRES_USER" --if-exists --force "$POSTGRES_DB" && createdb -U "$POSTGRES_USER" "$POSTGRES_DB"'
compose exec -T db sh -c 'pg_restore -U "$POSTGRES_USER" -d "$POSTGRES_DB" --no-owner --no-privileges --exit-on-error' < "$src/db.dump"

log "이미지 복원"
docker run --rm -i -v "$UPLOADS_VOLUME":/data alpine:3.22 \
    sh -c 'find /data -mindepth 1 -delete && tar -C /data -xzf - && chown -R 1001:1001 /data' < "$src/uploads.tar.gz"

log "서비스 시작"
compose up -d
wait_healthy backend 240 || die "백엔드가 정상 상태가 되지 않았습니다. 위 로그를 확인하세요."
wait_healthy frontend 120 || die "프론트엔드가 정상 상태가 되지 않았습니다."
log "복원 완료"
