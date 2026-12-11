#!/bin/sh
# 공식 nginx 이미지의 /docker-entrypoint.d/ 에서 nginx 시작 직전에 실행된다 (20-envsubst-on-templates.sh 다음).
# 1) 이미지 기본 설정(default.conf)을 지우고, IPv6가 없으면 [::] listen을 뺀다.
# 2) 인증서가 아직 없으면 HTTPS 설정을 잠시 꺼서 nginx가 HTTP(인증서 발급용)만으로 뜨게 한다.
# 3) 6시간마다 인증서를 확인해 nginx를 reload 한다. certbot이 갱신한 인증서를 반영하고,
#    처음 발급된 인증서가 생기면 꺼 두었던 HTTPS 설정을 켠다.
set -eu

CONF_DIR=/etc/nginx/conf.d
HTTPS_CONF="$CONF_DIR/10-https.conf"
CERT="/etc/letsencrypt/live/${DOMAIN:?DOMAIN must be set}/fullchain.pem"
RELOAD_INTERVAL="${NGINX_RELOAD_INTERVAL:-6h}"

rm -f "$CONF_DIR/default.conf"

# IPv6를 쓸 수 없는 호스트(Docker 기본 설정 등)에서는 [::] listen을 빼야 nginx가 뜬다
if [ ! -f /proc/net/if_inet6 ]; then
    sed -i '/listen \[::\]/d' "$CONF_DIR"/*.conf
fi

if [ ! -f "$CERT" ] && [ -f "$HTTPS_CONF" ]; then
    mv "$HTTPS_CONF" "$HTTPS_CONF.disabled"
    echo "futureai-tls: $CERT 이 없어 HTTPS를 끈 채로 시작합니다. scripts/ops/init-letsencrypt.sh 로 인증서를 발급하세요." >&2
fi

(
    while sleep "$RELOAD_INTERVAL"; do
        if [ -f "$HTTPS_CONF.disabled" ] && [ -f "$CERT" ]; then
            mv "$HTTPS_CONF.disabled" "$HTTPS_CONF"
            echo "futureai-tls: 인증서를 찾아 HTTPS를 켭니다." >&2
        fi
        nginx -t -q && nginx -s reload
    done
) &
