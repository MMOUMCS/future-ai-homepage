#!/usr/bin/env bash
# DB와 업로드 이미지를 같은 시점에 백업한다.
#
#   scripts/ops/backup.sh            # BACKUP_DIR/<날짜-시각>/ 에 저장하고 보관 기간이 지난 백업을 지운다
#   scripts/ops/backup.sh pre-deploy # 이름 뒤에 꼬리표를 붙인다 (배포 직전 백업 등). 꼬리표가 붙은 백업도 같은 규칙으로 정리된다
#
# 만들어지는 파일
#   db.dump          pg_dump 사용자 지정 형식 (pg_restore로 복원)
#   uploads.tar.gz   업로드 볼륨 전체
#   manifest.txt     만든 시각, 배포된 이미지 태그, 파일 크기
#   SHA256SUMS       무결성 확인용
#
# 순서: DB를 먼저 뜨고 이미지를 묶는다. 이미지 파일은 지우기 전에 DB에서 먼저 빠지므로,
# 이 순서면 백업된 DB가 가리키는 이미지는 백업된 압축 파일 안에 반드시 있다.
#
# 보관: 매일 백업 BACKUP_KEEP_DAILY일(기본 14), 매월 1일 백업 BACKUP_KEEP_MONTHLY개월(기본 6).
# BACKUP_RSYNC_TARGET이 있으면 끝난 뒤 rsync로 한 부 더 복사한다 (같은 디스크만 쓰면 디스크 고장 때 함께 잃는다).

source "$(dirname "${BASH_SOURCE[0]}")/lib.sh"
require_env_file

BACKUP_DIR="$(env_value BACKUP_DIR /var/backups/futureai)"
KEEP_DAILY="$(env_value BACKUP_KEEP_DAILY 14)"
KEEP_MONTHLY="$(env_value BACKUP_KEEP_MONTHLY 6)"
RSYNC_TARGET="$(env_value BACKUP_RSYNC_TARGET "")"
UPLOADS_VOLUME="${UPLOADS_VOLUME:-futureai-prod-uploads}"

[[ "$KEEP_DAILY" =~ ^[0-9]+$ && "$KEEP_MONTHLY" =~ ^[0-9]+$ ]] || die "BACKUP_KEEP_DAILY, BACKUP_KEEP_MONTHLY는 숫자여야 합니다."

label="${1:-}"
[[ -z "$label" || "$label" =~ ^[a-z0-9-]+$ ]] || die "꼬리표는 영문 소문자·숫자·-만 쓸 수 있습니다."
name="$(date '+%Y%m%d-%H%M%S')${label:+-$label}"
target="$BACKUP_DIR/$name"
partial="$BACKUP_DIR/.partial-$name"

mkdir -p "$BACKUP_DIR"
chmod 700 "$BACKUP_DIR"
rm -rf "$partial"
mkdir -p "$partial"
trap 'rm -rf "$partial"' EXIT

log "백업 시작: $target"

compose ps --status running -q db | grep -q . || die "db 컨테이너가 실행 중이 아닙니다."
compose exec -T db sh -c 'pg_dump -U "$POSTGRES_USER" -d "$POSTGRES_DB" --format=custom --no-owner --no-privileges' \
    > "$partial/db.dump"
# 덤프가 정상인지 목록을 읽어 확인한다
compose exec -T db pg_restore --list < "$partial/db.dump" > /dev/null || die "DB 덤프를 읽을 수 없습니다."
log "DB 덤프 완료 ($(du -h "$partial/db.dump" | cut -f1))"

docker volume inspect "$UPLOADS_VOLUME" > /dev/null 2>&1 || die "업로드 볼륨 $UPLOADS_VOLUME 이 없습니다."
docker run --rm -v "$UPLOADS_VOLUME":/data:ro alpine:3.22 tar -C /data -czf - . > "$partial/uploads.tar.gz"
tar -tzf "$partial/uploads.tar.gz" > /dev/null || die "이미지 압축 파일을 읽을 수 없습니다."
log "이미지 백업 완료 ($(du -h "$partial/uploads.tar.gz" | cut -f1))"

{
    echo "created_at=$(date -Iseconds)"
    echo "image_tag=$(env_value IMAGE_TAG unknown)"
    echo "db_dump_bytes=$(stat -c %s "$partial/db.dump")"
    echo "uploads_bytes=$(stat -c %s "$partial/uploads.tar.gz")"
} > "$partial/manifest.txt"
(cd "$partial" && sha256sum db.dump uploads.tar.gz manifest.txt > SHA256SUMS)
chmod 600 "$partial"/*
mv "$partial" "$target"
trap - EXIT
log "백업 완료: $target"

# 보관 기간 정리: 이름이 YYYYMMDD-HHMMSS 로 시작하는 폴더만 대상
today_epoch="$(date -d "$(date +%F)" +%s)"
for dir in "$BACKUP_DIR"/[0-9][0-9][0-9][0-9][0-9][0-9][0-9][0-9]-[0-9][0-9][0-9][0-9][0-9][0-9]*; do
    [[ -d "$dir" ]] || continue
    base="$(basename "$dir")"
    day="${base:0:8}"
    day_epoch="$(date -d "$day" +%s 2>/dev/null)" || continue
    age_days=$(( (today_epoch - day_epoch) / 86400 ))
    (( age_days < KEEP_DAILY )) && continue
    if [[ "${day:6:2}" == "01" ]] && (( age_days < KEEP_MONTHLY * 31 )); then
        continue
    fi
    log "보관 기간이 지난 백업 삭제: $base"
    rm -rf -- "$dir"
done

if [[ -n "$RSYNC_TARGET" ]]; then
    log "외부 복사: $RSYNC_TARGET"
    rsync -a --delete "$BACKUP_DIR"/ "$RSYNC_TARGET"/ || die "외부 복사 실패 (로컬 백업은 정상)"
fi
