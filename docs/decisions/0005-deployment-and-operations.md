# 0005. 운영 배포와 운영 준비

- 상태: 확정 (서버·도메인·메일 계정 등 아래 "미확정"은 오픈 전에 정한다)
- 날짜: 2026-12-01

## 결정

| 항목 | 결정 | 이유 |
| --- | --- | --- |
| 운영 실행 | `docker-compose.prod.yml` (프로젝트 `futureai-prod`), 서버는 이미지를 받아서만 실행 | 서버에 빌드 도구가 필요 없고, 같은 이미지를 되돌리기에 쓸 수 있다. 개발용 compose와 같은 서버에 함께 띄울 수 있다 |
| 이미지 저장소 | GHCR (`ghcr.io/<owner>/futureai-homepage-{backend,frontend}`), 태그 `sha-<커밋 7자리>` | GitHub 안에서 끝나고 별도 계정·비용이 없다. 커밋 단위 태그로 어떤 코드가 배포됐는지 바로 안다 |
| 배포 방식 | main 머지 → Actions가 빌드·푸시 → SSH로 서버의 `scripts/ops/deploy.sh <태그>` 실행 | Docker와 SSH만 되면 NAS·클라우드 어디든 같은 방식. 서버 변수 `DEPLOY_ENABLED`로 켜고 끈다 |
| HTTPS | Nginx + Let's Encrypt(certbot, HTTP-01 webroot). certbot 12시간마다 갱신 확인, Nginx 6시간마다 reload | 무료, 자동 갱신. 서버 이전 시 새로 발급하면 된다 |
| 도메인 | `.env`의 `DOMAIN`, `EXTRA_DOMAINS`로 주입. 추가 도메인(www 등)은 대표 도메인으로 301 | 도메인이 정해지지 않아도 설정을 끝낼 수 있다 |
| 보안 헤더 | HSTS(1년, 서브도메인 제외), CSP(`'unsafe-inline'` 허용), nosniff, frame 차단 등을 Nginx에서 | 앱 코드와 분리해 한 곳에서 관리 |
| 요청 수 제한 | Nginx IP별: 로그인 분당 10, 문의 분당 6, API 초당 30 | 백엔드 제한(계정 잠금, 문의 10분 5건)의 앞단 방어 |
| 클라이언트 IP | Nginx가 `X-Forwarded-For`를 `$remote_addr`로 덮어씀 | 이어 붙이면 위조 가능 (보안 점검 1번) |
| 백업 | 매일 03:00 `pg_dump` + 업로드 볼륨 tar, 배포·복원 직전 자동 백업. 보관 매일 14일·매월 6개월, 선택적으로 rsync로 다른 장소에 복사 | DB와 이미지를 같은 시점으로 묶어야 복원 후 이미지가 깨지지 않는다 |
| 의존성 검사 | Trivy(운영 이미지), npm audit, Dependabot. 고칠 수 있는 HIGH 이상이면 실패 | 코드가 그대로여도 새 취약점이 나오므로 매주 실행 |

## 미확정 (오픈 전에 정할 것)

1. 최종 운영 서버 (지금 NAS 유지 또는 클라우드). 서버 CPU가 ARM이면 `IMAGE_PLATFORMS=linux/arm64`.
2. NAS의 SSH를 인터넷에 열지, 서버에 self-hosted runner를 둘지 ([런북 §7](../operations/runbook.md#7-선택-사항과-확장)).
3. 도메인, 실제 메일(SMTP) 계정.
4. 백업을 한 부 더 둘 다른 장소 (다른 NAS, 클라우드 저장소).
5. 배포 전 승인자 지정 여부 (GitHub `production` 환경).

## 관련 문서

- [배포·운영 런북](../operations/runbook.md)
- [보안 점검 결과](../operations/security-review.md)
- [오픈 체크리스트](../operations/launch-checklist.md)
