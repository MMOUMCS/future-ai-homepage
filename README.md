# FutureAI 홈페이지

> **포트폴리오용 공개 버전**: 실제 회사 홈페이지 프로젝트를 바탕으로 회사명·로고·제품명·고객 기관명·인물·연혁 등 식별 정보를 가상의 이름(FUTURE AI)과 일반화된 문구로 바꾼 사본입니다. 화면 디자인·구조와 코드는 원본과 같으며, 수치와 실적은 예시 값입니다.

FutureAI 회사 홈페이지와 관리자(CMS) 저장소입니다. 화면 디자인과 레이아웃은 고정하고, 관리자 페이지에서 콘텐츠(메인, 회사소개, 사업영역, 솔루션, 구축사례, 공지사항, 팝업, 문의, SEO)를 수정·관리합니다.

처음 합류했다면 이 문서 → [CONTRIBUTING.md](CONTRIBUTING.md) → [docs/decisions/](docs/decisions/) 순서로 읽어 주세요.

## 기술 스택

| 영역 | 기술 | 버전 |
| --- | --- | --- |
| Frontend | Next.js (App Router, JavaScript), React | Next.js 16.4, React 19.3, Node.js 22 LTS |
| Backend | Java, Spring Boot, Spring Data JPA | Java 21 LTS, Spring Boot 4.1.3 |
| DB | PostgreSQL, Flyway | PostgreSQL 17, Flyway 12 (Spring Boot 관리 버전) |
| 빌드 | Gradle Wrapper, npm | Gradle 9.9 |
| 실행·배포 | Docker, Docker Compose, Nginx, GitHub Actions | Nginx 1.28 |
| 이미지 저장 | Docker 볼륨 (`uploads`) | |

## 폴더 구조

```
.
├── backend/            Spring Boot API 서버 (Gradle)
│   └── src/main/resources/db/migration/   Flyway 마이그레이션 (V1__init.sql …)
├── frontend/           Next.js 사용자 화면 + 관리자 화면
├── nginx/              Nginx 설정 (local.conf: 로컬·개발 서버용 HTTP, prod/: 운영 HTTPS)
├── scripts/ops/        운영 서버 스크립트 (배포, 백업·복원, 인증서 발급)
├── docs/api/           API 명세 (openapi.yaml), 화면 섹션 구조
├── docs/decisions/     확정된 결정사항 기록 (ADR)
├── docs/operations/    배포·운영 런북, 보안 점검 결과, 오픈 체크리스트
├── design/             원본 HTML·CSS 시안 (참고용, 직접 수정하지 않음. 시안 PR 머지 후 생김)
├── docker-compose.yml       로컬·개발 서버 실행
├── docker-compose.prod.yml  운영 서버 실행 (GHCR 이미지 + HTTPS)
├── .env.example             환경 변수 예시 (.env로 복사해서 사용)
└── .env.production.example  운영 서버 환경 변수 예시
```

## 요청 흐름

```
브라우저 ──► Nginx(:8000)
              ├─ /api/**      ──► backend:8080 (Spring Boot)
              ├─ /uploads/**  ──► uploads 볼륨 (읽기 전용으로 직접 제공)
              └─ 그 외         ──► frontend:3000 (Next.js)
```

- 한 도메인에서 모두 제공하므로 CORS 설정이 필요 없습니다.
- API 경로 규칙: 공개 API는 `/api/public/**`, 관리자 API는 `/api/admin/**` (인증 필수). 헬스 체크는 `/api/actuator/health`. 전체 명세는 [docs/api/openapi.yaml](docs/api/openapi.yaml).
- Next.js 서버 컴포넌트에서 백엔드를 부를 때는 내부 주소 `BACKEND_INTERNAL_URL`(`http://backend:8080`)을, 브라우저에서는 상대 경로 `/api`를 씁니다.

## 빠른 시작 (전체를 Docker로 실행)

필요한 것: Docker, Docker Compose v2

```bash
cp .env.example .env          # DB_PASSWORD 등을 바꿔 주세요
docker compose up -d --build
```

- 사이트: http://localhost:8000
- 관리자: http://localhost:8000/admin (계정은 `.env`의 `ADMIN_INITIAL_USERNAME`/`ADMIN_INITIAL_PASSWORD`, 첫 로그인 후 비밀번호 변경)
- 테스트 메일함(Mailpit): http://localhost:8025 — 문의 알림 메일이 실제로 나가지 않고 여기에 쌓인다
- 헬스 체크: http://localhost:8000/api/actuator/health → `{"status":"UP"}`
- 중지: `docker compose down` (데이터 볼륨까지 지우려면 `docker compose down -v`, 복구 불가)

## 개발 모드 (코드 수정하며 실행)

DB만 Docker로 띄우고 백엔드·프론트엔드는 로컬에서 실행하면 수정 사항이 바로 반영됩니다.

필요한 것: JDK 21, Node.js 22 이상, Docker

```bash
cp .env.example .env
docker compose up -d db                       # 127.0.0.1:5432 로 열림

# 백엔드 (http://localhost:8080)
cd backend
DB_PASSWORD=change-me \
ADMIN_INITIAL_USERNAME=admin ADMIN_INITIAL_PASSWORD='Change-Me-2026!' \
UPLOAD_SERVE_FROM_BACKEND=true \
./gradlew bootRun                             # DB_PASSWORD는 .env와 같은 값

# 프론트엔드 (http://localhost:3000)
cd frontend
npm install
npm run dev                                   # /api, /uploads 요청은 localhost:8080 으로 전달됨
```

백엔드 주소를 바꾸려면 `DEV_BACKEND_URL=http://주소:8080 npm run dev` 로 실행합니다.

## 빌드와 테스트

```bash
# 백엔드: 컴파일 + 테스트 (Testcontainers로 실제 PostgreSQL에 마이그레이션 적용, Docker 필요)
cd backend && ./gradlew build

# 프론트엔드: 린트 + 프로덕션 빌드
cd frontend && npm run lint && npm run build

# API 명세 검사 (docs/api/openapi.yaml 을 바꿨을 때)
npx @redocly/cli@2 lint docs/api/openapi.yaml --config docs/api/redocly.yaml
```

PR을 올리기 전에 위 명령이 모두 통과해야 합니다.

### CI (GitHub Actions)

PR과 `main` 푸시마다 [`.github/workflows/ci.yml`](.github/workflows/ci.yml)이 아래 작업을 실행합니다. 하나라도 실패하면 머지하지 않습니다.

| 작업 | 내용 |
| --- | --- |
| Backend (build + test) | `./gradlew build` — Testcontainers PostgreSQL에 마이그레이션 적용 후 테스트 |
| Frontend (lint + build) | `npm ci`, `npm run lint`, `npm run build` |
| API spec (OpenAPI lint) | `docs/api/openapi.yaml` 검사 |
| Flyway (applied migrations unchanged) | 기준 브랜치에 있던 마이그레이션 파일의 수정·삭제를 막음 (PR에서만) |
| Docker images build | 백엔드·프론트엔드 Dockerfile 빌드, 개발·운영 compose 파일 검사, 운영 Nginx 설정 검사, 운영 스크립트 shellcheck |

[`.github/workflows/security.yml`](.github/workflows/security.yml)은 PR·main 푸시와 매주 월요일에 의존성 취약점을 검사합니다 (Trivy로 운영 이미지, `npm audit`). 고칠 수 있는 HIGH 이상 취약점이 있으면 실패합니다. Dependabot이 매주 의존성 업데이트 PR을 올립니다.

### 배포 (CD)

main에 머지되면 [`.github/workflows/deploy.yml`](.github/workflows/deploy.yml)이 이미지를 GHCR에 올리고 운영 서버에 배포합니다. 서버 준비, 필요한 Secrets, 되돌리기, 백업·복원은 [docs/operations/runbook.md](docs/operations/runbook.md)를 보세요.

백엔드 테스트가 실패하면 실행 결과 페이지의 Artifacts에서 `backend-test-report`를 내려받아 원인을 봅니다.

### 디자인 데모 (GitHub Pages)

백엔드 없이 화면만 보여 주는 정적 사이트입니다. main에 푸시하면 [`.github/workflows/pages.yml`](.github/workflows/pages.yml)이 `https://<계정>.github.io/<저장소>/`에 배포합니다.

- 데이터: [`frontend/demo/public-api.json`](frontend/demo/public-api.json) — 초기 데이터(Flyway 시드)로 띄운 백엔드의 공개 API 응답을 저장한 값. 공지 5건은 데모용 예시 글입니다.
- 데모에서 빠지는 기능: 관리자(`/admin`), 문의 전송(누르면 "데모라 전송되지 않는다"는 문구), 팝업, 공지 조회수 증가.
- 처음 한 번: 저장소 **Settings > Pages > Source**를 **GitHub Actions**로 바꿉니다. 무료 플랜은 공개 저장소에서만 Pages를 쓸 수 있습니다.

```bash
# 로컬에서 데모 빌드 (결과: frontend/out-demo, 하위 경로 기본값 /future-ai-homepage)
scripts/demo/build.sh
# 하위 경로 없이 빌드해 바로 확인
scripts/demo/build.sh "" && npx serve frontend/out-demo

# 데이터 다시 저장 (백엔드를 띄운 뒤)
node scripts/demo/snapshot-public-api.mjs http://localhost:8080
```

빌드 스크립트는 `frontend`를 `frontend/.demo-build`에 복사해 관리자 코드를 빼고, 서버 캐시를 쓰는 `lib/api/server.js`와 저장 값을 읽는 `lib/demoData.js`를 [`scripts/demo/overlay`](scripts/demo/overlay)의 데모용 파일로 바꾼 뒤 `NEXT_PUBLIC_DEMO=1`로 정적 export 합니다 (정적 export는 cacheComponents를 쓸 수 없음). 운영 빌드에는 영향이 없습니다.

## 환경 변수

| 이름 | 사용처 | 설명 |
| --- | --- | --- |
| `DB_NAME`, `DB_USERNAME`, `DB_PASSWORD` | db, backend | PostgreSQL 접속 정보. `DB_PASSWORD`는 필수 |
| `DB_PORT` | db | 호스트에 열 DB 포트 (127.0.0.1에만 바인딩) |
| `HTTP_PORT` | nginx | 브라우저 접속 포트 (기본 8000) |
| `DB_URL` | backend | JDBC URL. Compose에서는 자동 설정 |
| `DEV_BACKEND_URL` | frontend 개발 모드 | `npm run dev` 시 API 전달 대상 (기본 `http://localhost:8080`) |
| `ADMIN_INITIAL_USERNAME`, `ADMIN_INITIAL_PASSWORD` | backend | 관리자 계정이 없을 때 최초 1회 생성. 이미 있으면 무시 |
| `SESSION_COOKIE_SECURE` | backend | 세션 쿠키 Secure. **운영(HTTPS)은 true**, 로컬 HTTP는 false |
| `UPLOAD_DIR` | backend | 업로드 이미지 저장 위치 (Compose에서는 `/app/uploads`) |
| `UPLOAD_SERVE_FROM_BACKEND` | backend | true면 백엔드가 `/uploads/**`를 직접 제공. Nginx 없이 bootRun할 때만 사용 |
| `MAIL_HOST`, `MAIL_PORT`, `MAIL_USERNAME`, `MAIL_PASSWORD`, `MAIL_SMTP_AUTH`, `MAIL_SMTP_STARTTLS` | backend | 문의 알림 메일 SMTP. 비우면 Compose의 Mailpit(테스트용)으로 보낸다. bootRun에서는 `SPRING_MAIL_HOST`가 없으면 메일을 보내지 않는다 |
| `MAIL_FROM` | backend | 알림 메일 보내는 사람 주소. 비우면 보내지 않음 |
| `SITE_URL` | backend, frontend | 사이트 주소 (예: `https://future-ai.example`). 백엔드는 알림 메일의 관리자 화면 주소, 프론트엔드는 공유 이미지 등 SEO 절대 주소에 쓴다. 운영(`docker-compose.prod.yml`)에서는 `https://${DOMAIN}` |
| `PRIVACY_POLICY_VERSION` | backend | 문의 동의 기록에 남길 개인정보 처리방침 버전 (기본 `2026-12-01`) |
| `MAILPIT_UI_PORT` | mailpit | 테스트 메일함 화면 포트 (기본 8025, 127.0.0.1에만 바인딩) |

운영 서버용 변수(도메인, 인증서 메일, 이미지 태그, 백업 보관 기간 등)는 [`.env.production.example`](.env.production.example)에 따로 정리되어 있습니다.

`.env`와 운영 비밀정보는 절대 커밋하지 않습니다. 새 변수를 추가하면 `.env.example`과 이 표를 함께 갱신합니다.

## 데이터와 백업 대상

| 데이터 | 위치 | 비고 |
| --- | --- | --- |
| DB | Docker 볼륨 `futureai-homepage_db-data` | `pg_dump`로 백업 |
| 업로드 이미지 | Docker 볼륨 `futureai-homepage_uploads` | 백엔드가 `/app/uploads`에 쓰고 Nginx가 읽기 전용으로 제공 |

DB와 이미지는 같은 시점에 함께 백업해야 합니다. 운영 서버는 볼륨 이름이 `futureai-prod-db-data`, `futureai-prod-uploads`이며, `scripts/ops/backup.sh`(매일 cron)와 `restore.sh`로 백업·복원합니다 → [런북 §4](docs/operations/runbook.md#4-백업과-복원).

## 개발 순서

1. 범위와 정책 확정 → [docs/decisions/0001](docs/decisions/0001-scope-and-content-policy.md)
2. 저장소 뼈대와 개발 규칙
3. DB 스키마와 API 계약 → [docs/decisions/0003](docs/decisions/0003-db-schema-and-api-contract.md), [docs/api/openapi.yaml](docs/api/openapi.yaml)
4. CI (PR마다 빌드·테스트)
5. 백엔드 공통 기능 (관리자 로그인, 예외 처리, 이미지 업로드)
6. 사용자 화면 Next.js 이전
7. **영역별 기능 개발** — 공지·팝업·문의·사이트 설정 → [docs/decisions/0004](docs/decisions/0004-admin-notice-popup-inquiry.md), 메인·회사소개·사업영역·솔루션·구축사례·SEO → [docs/decisions/0006](docs/decisions/0006-site-content-admin.md) 완료
8. 배포 (Nginx HTTPS, 인증서 자동 갱신, CD, 백업) → [docs/decisions/0005](docs/decisions/0005-deployment-and-operations.md), [런북](docs/operations/runbook.md)
9. 운영 준비 → [보안 점검 결과](docs/operations/security-review.md), [오픈 체크리스트](docs/operations/launch-checklist.md)
