#!/usr/bin/env bash
# Let's Encrypt 인증서를 처음 발급한다. 서버를 처음 설치할 때 한 번만 실행한다 (이후 갱신은 certbot 컨테이너가 자동으로 한다).
#
#   scripts/ops/init-letsencrypt.sh            # 실제 인증서
#   scripts/ops/init-letsencrypt.sh --staging  # 테스트용 인증서 (발급 한도에 걸리지 않음. 브라우저 경고가 뜬다)
#
# 미리 필요한 것: DOMAIN·EXTRA_DOMAINS의 DNS A(AAAA) 레코드가 이 서버를 가리키고, 외부에서 80번 포트로 들어올 수 있어야 한다.

source "$(dirname "${BASH_SOURCE[0]}")/lib.sh"
require_env_file

domain="$(env_value DOMAIN "")"
extra="$(env_value EXTRA_DOMAINS "")"
email="$(env_value LETSENCRYPT_EMAIL "")"
[[ -n "$domain" && "$domain" != "example.com" ]] || die ".env의 DOMAIN을 실제 도메인으로 채우세요."
[[ -n "$email" ]] || die ".env의 LETSENCRYPT_EMAIL을 채우세요 (만료 안내를 받는 주소)."

args=(certonly --webroot -w /var/www/certbot --email "$email" --agree-tos --no-eff-email
      --cert-name "$domain" -d "$domain" --non-interactive --keep-until-expiring)
for d in $extra; do
    args+=(-d "$d")
done
if [[ "${1:-}" == "--staging" ]]; then
    args+=(--staging)
    log "테스트(staging) 인증서를 발급합니다."
fi

log "nginx를 HTTP 모드로 시작 (인증서가 없으면 HTTPS는 꺼진 채로 뜬다)"
compose up -d nginx

log "인증서 발급: $domain $extra"
compose run --rm --entrypoint certbot certbot "${args[@]}"

log "nginx 재시작 (HTTPS 켜기)"
compose restart nginx
log "완료: https://$domain"
