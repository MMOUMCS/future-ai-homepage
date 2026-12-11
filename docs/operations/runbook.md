# 배포·운영 런북

운영 서버를 처음 준비하는 순서, 평소 배포·되돌리기, 백업·복원, 장애 때 볼 것을 정리한다.
서버는 지금 Ubuntu NAS를 쓰고 최종 서버는 정해지지 않았으므로, Docker와 SSH만 되는 Linux 서버면 같은 절차로 옮길 수 있게 만들었다.

## 1. 구성

```
인터넷 ─► :80  nginx ── /.well-known/acme-challenge/ (인증서 발급) / 그 외 → https 로 이동
       ─► :443 nginx ─┬─ /api/**     → backend:8080 (Spring Boot)   ← 로그인·문의는 IP별 요청 수 제한
                      ├─ /uploads/** → uploads 볼륨 (이미지 파일만, 읽기 전용)
                      └─ 그 외        → frontend:3000 (Next.js)
       certbot: 12시간마다 갱신 확인 (만료 30일 전 갱신) · nginx: 6시간마다 reload 해서 새 인증서 반영
       db: PostgreSQL 17 (호스트 포트 없음)
```

| 파일 | 역할 |
| --- | --- |
| `docker-compose.prod.yml` | 운영 서비스 정의. 이미지는 GHCR에서 받는다 (서버에서 빌드하지 않음) |
| `.env.production.example` | 서버 `.env`의 예시. 실제 `.env`는 서버에만 둔다 |
| `nginx/prod/` | HTTPS, 보안 헤더(CSP·HSTS 등), 요청 수 제한, 인증서 없을 때 HTTP로 시작하는 스크립트 |
| `scripts/ops/deploy.sh` | 지정한 이미지 태그로 배포 (배포 직전 자동 백업, 헬스 체크) |
| `scripts/ops/backup.sh`, `restore.sh` | DB+이미지 백업·복원, 보관 기간 정리 |
| `scripts/ops/init-letsencrypt.sh` | 인증서 최초 발급 |
| `.github/workflows/deploy.yml` | main 머지 → 이미지 빌드·GHCR 푸시 → SSH로 `deploy.sh` 실행 |

로컬·개발용 `docker-compose.yml`(프로젝트 `futureai-homepage`)과 운영용(프로젝트 `futureai-prod`, 볼륨 `futureai-prod-*`)은 이름이 달라 같은 서버에 함께 띄워도 섞이지 않는다. 단 운영은 80·443 포트를 쓰므로 다른 웹 서버가 그 포트를 쓰고 있으면 안 된다.

## 2. 처음 설치 (한 번만)

### 2-1. 서버 준비

1. Docker Engine과 Compose v2 설치: <https://docs.docker.com/engine/install/ubuntu/>
2. 배포 전용 사용자를 만들고 docker 그룹에 넣는다 (GitHub Actions가 이 사용자로 SSH 접속한다).
   ```bash
   sudo adduser --disabled-password deploy
   sudo usermod -aG docker deploy
   sudo mkdir -p /opt/futureai-homepage /var/backups/futureai
   sudo chown deploy:deploy /opt/futureai-homepage /var/backups/futureai
   ```
   docker 그룹은 사실상 root 권한이므로 이 계정은 키로만 접속하게 하고 비밀번호 로그인은 막는다.
3. 배포용 SSH 키를 만든다 (본인 PC에서). 개인키는 GitHub Secret에만 넣고 다른 곳에 두지 않는다.
   ```bash
   ssh-keygen -t ed25519 -C "github-actions-deploy" -f futureai_deploy -N ""
   # futureai_deploy.pub 내용을 서버 /home/deploy/.ssh/authorized_keys 에 추가
   ssh-keyscan -p 22 <서버 주소>    # 출력 전체를 SSH_KNOWN_HOSTS Secret으로 쓴다
   ```
4. 방화벽·공유기: 외부에서 80, 443(웹)과 SSH 포트가 서버로 들어오게 연다. SSH는 가능하면 기본 22가 아닌 포트와 키 인증만 쓴다.
   NAS의 SSH를 인터넷에 열고 싶지 않으면 §7의 "self-hosted runner" 방식을 쓴다.
5. DNS: `DOMAIN`과 `EXTRA_DOMAINS`(예: www)의 A 레코드를 서버 공인 IP로 지정한다.

### 2-2. GitHub 설정

Settings > Secrets and variables > Actions

| 종류 | 이름 | 값 |
| --- | --- | --- |
| Secret | `SSH_HOST` | 서버 주소 (도메인 또는 IP) |
| Secret | `SSH_USER` | `deploy` |
| Secret | `SSH_PRIVATE_KEY` | 위에서 만든 `futureai_deploy` 개인키 전체 |
| Secret | `SSH_KNOWN_HOSTS` | `ssh-keyscan` 출력 전체 (서버 위장을 막는다. 서버를 바꾸면 다시 넣는다) |
| Variable | `DEPLOY_ENABLED` | `true` 로 두어야 서버에 배포한다. 비어 있으면 이미지 빌드·푸시만 한다 |
| Variable | `DEPLOY_PATH` | 서버 배포 폴더 (기본 `/opt/futureai-homepage`) |
| Variable | `SSH_PORT` | SSH 포트 (기본 22) |
| Variable | `PUBLIC_URL` | 배포 후 확인할 주소, 예: `https://example.com` (비우면 확인 생략) |
| Variable | `IMAGE_PLATFORMS` | 서버 CPU. 기본 `linux/amd64`, ARM 서버면 `linux/arm64` |

Settings > Environments 에서 `production` 환경을 만들고, 배포 전에 사람이 승인하게 하려면 Required reviewers를 지정한다.
GHCR 이미지는 기본 private이며, 배포 작업이 그때만 유효한 토큰으로 로그인해서 받으므로 따로 토큰을 만들 필요가 없다.

### 2-3. 첫 배포와 인증서

1. 서버에 `.env`를 만든다. 배포 폴더에 파일이 아직 없으면 먼저 Actions > Deploy > Run workflow 를 한 번 실행하면
   (`.env`가 없어 배포 단계는 실패하지만) 파일이 복사된다. 또는 저장소에서 직접 복사해도 된다.
   ```bash
   cd /opt/futureai-homepage
   cp .env.production.example .env && chmod 600 .env
   vi .env   # DOMAIN, EXTRA_DOMAINS, LETSENCRYPT_EMAIL, DB_PASSWORD(openssl rand -base64 32), ADMIN_INITIAL_* 등
   ```
2. Actions > Deploy > Run workflow 로 배포한다 (또는 main에 머지). 이때 nginx는 인증서가 없어 HTTP(80)만 켠 채로 뜬다.
3. 서버에서 인증서를 발급한다. 처음에는 `--staging`으로 한 번 시험해 보고, 되면 실제 발급을 한다 (실제 발급은 주당 횟수 제한이 있다).
   ```bash
   scripts/ops/init-letsencrypt.sh --staging
   # 시험 인증서를 지우고 실제 인증서 발급 (<DOMAIN>은 .env의 DOMAIN 값)
   docker compose -f docker-compose.prod.yml run --rm --entrypoint certbot certbot delete --cert-name <DOMAIN> --non-interactive
   scripts/ops/init-letsencrypt.sh
   ```
4. `https://<DOMAIN>` 접속 → 관리자 로그인 → **비밀번호 변경** → 서버 `.env`에서 `ADMIN_INITIAL_PASSWORD` 값을 지운다.
5. 자동 백업을 등록한다 (§4).
6. [오픈 체크리스트](launch-checklist.md)를 끝까지 확인한다.

## 3. 평소 배포와 되돌리기

- **배포**: PR을 main에 머지하면 자동으로 `sha-<커밋 7자리>` 이미지가 만들어지고 배포된다.
  `deploy.sh`가 배포 직전 백업 → 이미지 교체 → 백엔드·프론트엔드 헬스 체크까지 하고, 실패하면 Actions가 빨간색이 된다.
- **되돌리기(이미지만)**: Actions > Deploy > Run workflow 에서 `image_tag`에 이전 태그를 넣는다.
  이전 태그는 서버 `.deploy-history`(시각, 새 태그, 이전 태그)나 GHCR 패키지 목록에서 찾는다. 서버에서 직접 해도 된다.
  ```bash
  cd /opt/futureai-homepage && scripts/ops/deploy.sh sha-1a2b3c4
  ```
- **DB까지 되돌리기**: 새 버전이 DB 마이그레이션(Flyway)을 적용한 뒤라면 옛 이미지가 새 스키마로 뜨지 않을 수 있다.
  이때는 배포 직전 백업으로 복원한 뒤 옛 태그로 배포한다 (그 사이 들어온 문의·수정 내용은 사라지므로 먼저 확인).
  ```bash
  scripts/ops/restore.sh /var/backups/futureai/<날짜-시각>-pre-deploy
  scripts/ops/deploy.sh <이전 태그>
  ```
- Nginx 설정(`nginx/prod/`)이 바뀐 배포는 `deploy.sh`가 nginx도 다시 시작한다 (1~2초 끊김).

## 4. 백업과 복원

### 무엇을, 언제

| 대상 | 방법 | 파일 |
| --- | --- | --- |
| DB 전체 | `pg_dump` (custom 형식) | `db.dump` |
| 업로드 이미지 볼륨 전체 | tar.gz | `uploads.tar.gz` |
| 무결성 | sha256 | `SHA256SUMS`, `manifest.txt`(시각, 이미지 태그, 크기) |

DB를 먼저 뜨고 이미지를 묶기 때문에, 백업된 DB가 가리키는 이미지는 항상 압축 파일 안에 있다.
인증서는 백업하지 않는다 (서버를 옮기면 새로 발급).

**자동 백업 등록** (deploy 사용자의 crontab, `crontab -e`):

```cron
# 매일 03:00 백업 (문의 자동 파기 03:30 전에)
0 3 * * * /opt/futureai-homepage/scripts/ops/backup.sh >> /var/backups/futureai/backup.log 2>&1
```

- 보관: 매일 백업 `BACKUP_KEEP_DAILY`일(기본 14일), 매월 1일 백업 `BACKUP_KEEP_MONTHLY`개월(기본 6개월). 배포 직전(`-pre-deploy`)·복원 직전(`-before-restore`) 백업도 같은 규칙으로 정리된다.
- **다른 장소에 한 부 더**: 같은 디스크에만 두면 디스크 고장·랜섬웨어 때 함께 잃는다. `.env`의 `BACKUP_RSYNC_TARGET`에 다른 NAS·서버(`user@host:/path`, SSH 키 필요)를 넣으면 백업 후 rsync로 복사한다.
  클라우드 저장소를 쓰려면 rclone 등으로 `BACKUP_DIR`을 따로 올리는 cron을 추가한다.
- 백업 파일에는 문의자 개인정보가 들어 있다. 폴더 권한은 700, 파일은 600으로 만들어진다. 외부 복사 대상도 접근을 제한한다.
- 관리자가 문의를 파기하거나 3년 지난 문의가 자동 삭제되어도 **백업에는 보관 기간(최대 약 6개월) 동안 남는다.** 개인정보 처리방침에 이 내용을 적는다.

### 복원

```bash
ls /var/backups/futureai/                      # 복원할 시점 고르기
scripts/ops/restore.sh /var/backups/futureai/20261201-030000
```

체크섬 확인 → 지금 상태를 `before-restore`로 백업 → 서비스 중지 → DB 다시 만들고 복원 → 이미지 볼륨 비우고 풀기 → 서비스 시작·헬스 체크 순서로 진행한다.
복원 시점의 `image_tag`(manifest.txt)보다 옛 이미지로는 복원하지 않는다.

**복원 연습**: 분기마다 한 번, 최근 백업을 다른 서버나 로컬에서 복원해 사이트가 뜨는지 확인한다. 한 번도 복원해 보지 않은 백업은 믿을 수 없다.

### 서버 이전

1. 새 서버에 §2-1을 하고 `.env`를 옮긴다 (DOMAIN 등 그대로).
2. 옛 서버에서 `backup.sh` → 백업 폴더를 새 서버로 복사.
3. 새 서버에서 `deploy.sh <현재 태그>` → `restore.sh <백업 폴더> --yes`.
4. DNS를 새 서버로 바꾸고, 반영되면 `init-letsencrypt.sh`.
5. GitHub Secrets의 `SSH_HOST`, `SSH_KNOWN_HOSTS`를 새 서버 값으로 바꾼다.

## 5. 자주 쓰는 명령

모두 배포 폴더(`/opt/futureai-homepage`)에서 실행한다. `alias dc='docker compose -f docker-compose.prod.yml'` 을 등록해 두면 편하다.

| 하고 싶은 것 | 명령 |
| --- | --- |
| 상태 보기 | `dc ps` |
| 로그 보기 | `dc logs -f --tail 200 backend` (frontend, nginx, db, certbot) |
| 다시 시작 | `dc restart backend` |
| DB 접속 | `dc exec db psql -U futureai futureai` |
| 인증서 상태 | `dc exec certbot certbot certificates` |
| 인증서 강제 갱신 시험 | `dc exec certbot certbot renew --dry-run --webroot -w /var/www/certbot` |
| 지금 배포된 태그 | `grep IMAGE_TAG .env`, `tail .deploy-history` |
| 디스크 사용량 | `docker system df`, `du -sh /var/backups/futureai` |

컨테이너 로그는 서비스마다 10MB × 5개까지만 남는다.

## 6. 장애 대응

| 증상 | 확인할 것 |
| --- | --- |
| 사이트 전체가 안 열림 | `dc ps`로 nginx 상태 → `dc logs nginx`. 80·443 포트를 다른 프로그램이 쓰는지 (`sudo ss -ltnp`) |
| 502 Bad Gateway | backend·frontend가 `healthy`인지 → `dc logs backend`. DB 연결 실패면 `.env`의 DB 값과 `dc ps db` |
| 인증서 만료 경고 | `dc logs certbot`, `dc exec certbot certbot certificates`. 80 포트가 외부에서 막히면 갱신이 실패한다 |
| 관리자 로그인이 바로 풀림 | HTTPS로 접속했는지 (세션 쿠키가 Secure) |
| 로그인 시 "잠시 잠겼습니다" | 5회 실패로 15분 잠금. 기다리거나, 급하면 DB에서 `update admin_account set locked_until = null, failed_login_count = 0 where username = '...';` |
| 429 Too Many Requests | Nginx 요청 수 제한. 정상 사용자가 자주 걸리면 `nginx/prod/templates/00-http.conf.template`의 rate·burst를 늘린다 |
| 문의 알림 메일이 안 옴 | 관리자 > 문의의 알림 상태(FAILED/SKIPPED), `dc logs backend | grep -i mail`, `.env`의 MAIL_* 값 |
| 디스크가 가득 참 | `docker image prune -a` (사용 중이 아닌 옛 이미지), 백업 보관 기간 줄이기 |

## 7. 선택 사항과 확장

- **SSH를 외부에 열지 않기 (self-hosted runner)**: 서버에 GitHub Actions runner를 설치하고 `deploy` 작업의 `runs-on`을 `self-hosted`로 바꾸면,
  runner가 GitHub에 바깥쪽으로 접속하므로 SSH 포트를 열 필요가 없다. 이때 SSH 단계 대신 `scripts/ops/deploy.sh`를 바로 실행하도록 고친다.
- **Nginx 앞에 다른 프록시(Cloudflare, 클라우드 로드밸런서)를 둘 때**: 지금 설정은 접속한 IP를 그대로 클라이언트 IP로 쓰므로,
  앞단 프록시를 두면 모든 요청이 프록시 IP 하나로 보여 요청 수 제한이 전체에 걸린다. `nginx/prod/templates/00-http.conf.template`에
  `set_real_ip_from <프록시 IP 대역>; real_ip_header X-Forwarded-For;`를 추가해 그 프록시만 신뢰하게 한다.
- **HSTS 강화**: 모든 서브도메인이 HTTPS로 운영된다고 확인되면 `includeSubDomains`(와 preload)를 붙인다 (`nginx/prod/snippets/security-headers.conf`).
- **외부 리소스 추가**: 지도·분석 스크립트·외부 폰트 등을 넣으면 CSP(`security-headers.conf`)에 해당 출처를 추가해야 화면에 나온다.
