# 보안 점검 결과 (9단계)

점검일: 2026-12-01 · 대상: 공지·팝업·문의·사이트 설정까지 머지된 상태의 백엔드·프론트엔드, 이번에 추가한 운영 배포 구성.
점검 방법: 코드 확인, 운영 구성(`docker-compose.prod.yml`)을 로컬에서 실제로 띄워 브라우저·curl로 확인, Trivy·npm audit 의존성 검사.

## 요약

| # | 항목 | 결과 | 조치 |
| --- | --- | --- | --- |
| 1 | 클라이언트 IP 위조로 문의 접수 제한 우회 | **취약 → 수정** | Nginx가 `X-Forwarded-For`를 실제 접속 IP로 덮어쓰게 함 (운영·로컬 설정 모두) |
| 2 | 로그인 무차별 대입 | 계정 잠금만 있음 → **보강** | Nginx IP별 제한 추가 (분당 10회, 순간 5회) |
| 3 | 문의 폼 도배 | 백엔드 IP별 제한 있음 → **보강** | Nginx IP별 제한 추가 (분당 6회, 순간 4회), 1번 수정으로 우회 차단 |
| 4 | 관리자 API 인증 (`/api/admin/**`) | 양호 | 모든 관리자 API를 자동으로 찾아 로그인 없이 막히는지 확인하는 테스트 추가 |
| 5 | CSRF·세션 | 양호 | 운영에서 세션 쿠키 Secure 강제 |
| 6 | 보안 헤더 (HSTS, CSP 등) | 없음 → **추가** | `nginx/prod/snippets/security-headers.conf` |
| 7 | 업로드 파일 | 양호 | Nginx가 이미지 확장자만 제공, `nosniff` |
| 8 | 비밀정보 관리 | 양호 | 운영 `.env` 예시 분리, 배포 키는 GitHub Secret, GHCR은 작업 동안만 유효한 토큰 |
| 9 | 의존성 취약점 | 프론트 이미지 HIGH·CRITICAL 11건 → **수정** | 운영 이미지에서 쓰지 않는 npm·yarn 제거. CI에 Trivy·npm audit, Dependabot 추가 |
| 10 | 백업 속 개인정보 | 주의 | 처리방침에 백업 보관 기간 명시 필요 (오픈 체크리스트) |

## 상세

### 1. 클라이언트 IP 위조 (수정함)

- 백엔드는 `server.forward-headers-strategy: framework`로 `X-Forwarded-For`의 **첫 번째 값**을 클라이언트 IP로 쓴다
  (문의 접수 제한 `InquiryRateLimiter`, 로그인 기록 `admin_login_history.ip`, 감사 로그).
- 기존 `nginx/local.conf`는 `$proxy_add_x_forwarded_for`로 클라이언트가 보낸 값 뒤에 실제 IP를 **이어 붙였다**. 그래서 요청마다
  `X-Forwarded-For: 1.2.3.<임의>`를 보내면 매번 다른 IP로 인식되어 문의 접수 제한(10분 5건)이 무력화되고 로그인 기록 IP도 조작된다.
- 확인: 운영 구성 컨테이너에서 백엔드로 `X-Forwarded-For: 10.9.9.N, 172.18.0.9`를 바꿔 가며 7번 보내면 7번 모두 202 (같은 값이면 6번째에 429).
- 조치: 운영·로컬 Nginx 모두 `proxy_set_header X-Forwarded-For $remote_addr;`로 덮어쓴다. 수정 후 Nginx를 거쳐 위조 헤더로 8번 보내면 6번째부터 429.
- 앞으로 Nginx 앞에 다른 프록시를 두면 `real_ip` 설정이 필요하다 ([런북 §7](runbook.md#7-선택-사항과-확장)).

### 2·3. 요청 수 제한

| 경로 | Nginx 제한 (IP별) | 백엔드 |
| --- | --- | --- |
| `POST /api/admin/auth/login` | 분당 10회, 순간 5회까지 허용 | 계정별 5회 실패 시 15분 잠금 |
| `POST /api/public/inquiries` | 분당 6회, 순간 4회 | 10분에 5건 |
| 그 밖의 `/api/**` | 초당 30회, 순간 60회 | - |

남은 위험(낮음): 계정 잠금은 아이디 기준이라, 남이 일부러 틀린 비밀번호를 넣어 관리자 계정을 15분씩 잠글 수 있다. Nginx 제한으로 한 IP의 속도는 묶이지만
여러 IP를 쓰면 가능하다. 관리자 수가 적고 영향이 "15분 로그인 불가"라 지금은 그대로 두고, 문제가 되면 아이디+IP 기준 잠금으로 바꾼다.

### 4. 관리자 API 인증

- `SecurityConfig`: `/api/admin/**`는 `ROLE_ADMIN` 필요, 목록에 없는 경로는 `denyAll`. 로그인·CSRF 토큰 발급만 예외.
- 프론트엔드 관리자 화면은 `/api/admin/auth/me`로 로그인 여부를 확인해 로그인 화면으로 보내고, 실제 데이터는 모두 백엔드가 세션으로 다시 검사한다 (프론트·백엔드 이중 확인).
- 추가한 테스트 `AdminEndpointSecurityTests`: 컨트롤러에 등록된 `/api/admin/**` 경로를 **전부** 찾아,
  ① 토큰 없이 조회 401·변경 403, ② 로그인 안 한 세션 + 올바른 CSRF 토큰으로 401인지 확인한다.
  다른 스레드에서 관리자 API를 새로 추가해도 자동으로 검사 대상이 된다.

### 5. CSRF·세션

- 상태 변경 요청은 세션 저장 CSRF 토큰(`X-XSRF-TOKEN`)이 필요하다. 공개 API(`/api/public/**`)는 세션을 쓰지 않아 CSRF 대상이 아니다.
- 로그인 시 세션 ID 교체(고정 공격 방지), 비밀번호 변경 시 다른 세션 끊기, 세션 30분, 쿠키 `HttpOnly`·`SameSite=Lax`.
- 운영 compose는 `SESSION_COOKIE_SECURE=true`를 고정한다. HTTPS 운영 구성에서 로그인 후 쿠키가 `Secure; HttpOnly; SameSite=Lax`인 것을 브라우저로 확인했다.
- 참고(낮음): `GET /api/admin/auth/csrf`는 로그인 전에도 세션을 만든다. 대량 호출로 세션 메모리를 채울 수 있으나 Nginx `/api/` 제한(초당 30회)과 세션 30분 만료로 실제 위험은 작다.

### 6. 보안 헤더

운영 Nginx가 모든 응답에 붙인다: `Strict-Transport-Security`(1년), `Content-Security-Policy`, `X-Content-Type-Options: nosniff`,
`X-Frame-Options: DENY`, `Referrer-Policy`, `Permissions-Policy`, `Cross-Origin-Opener-Policy`. `server_tokens off`, `X-Powered-By` 숨김.

CSP는 Next.js 인라인 스크립트 때문에 `script-src 'self' 'unsafe-inline'`이다. 공지 본문 HTML은 백엔드에서 OWASP sanitizer로 걸러
(`NoticeHtmlSanitizer`, 허용 태그·`http/https/mailto` 링크·`/uploads/` 이미지만) 저장하므로 저장형 XSS의 1차 방어는 백엔드에 있다.
더 엄격한 nonce 기반 CSP는 Next.js 미들웨어가 필요해 이번 범위에서 제외했다.

확인: 운영 구성을 띄워 메인·회사소개·공지·사업영역·솔루션·관리자 로그인·관리자 각 메뉴를 브라우저로 열었을 때 CSP 위반·스크립트 오류 0건.

### 7. 업로드

- 백엔드: 10MB 제한, 파일 앞부분(매직 바이트)으로 형식 판별, 픽셀 수 제한(5천만), JPEG·PNG와 큰 WebP는 서버가 다시 인코딩(메타데이터 제거),
  저장 이름은 서버가 만든 UUID, 경로 이탈 검사.
- GIF와 긴 변 2560px 이하 WebP는 원본 그대로 저장한다. 실행 위험은 아래 Nginx 설정으로 막히지만, 원본에 든 메타데이터(촬영 위치 등)가 남을 수 있다 (낮음, 아래 "넘길 사항" 6).
- Nginx: `/uploads/`에서 `jpg/jpeg/png/webp/gif` 확장자만 제공하고 나머지는 404. `nosniff`로 브라우저의 형식 추측 차단.

### 8. 비밀정보

- 저장소에 운영 비밀정보 없음 (`.env`, `.env.*`는 `.gitignore`, 예시 파일만 커밋).
- 운영 예시(`.env.production.example`)는 관리자 초기 비밀번호·DB 비밀번호를 비워 두었다 (개발용 예시의 공개된 기본 비밀번호를 운영에 쓰지 않게).
- 배포: SSH 개인키·서버 주소는 GitHub Secret, 서버 지문(`SSH_KNOWN_HOSTS`)을 검사한다. GHCR 로그인은 작업 동안만 유효한 `GITHUB_TOKEN`을 stdin으로 넘기고 끝나면 로그아웃한다.

### 9. 의존성

- Trivy로 운영 이미지 검사(고칠 수 있는 HIGH·CRITICAL): 백엔드 0건. 프론트엔드 11건이 모두 `node:22-alpine`에 들어 있는 **npm CLI 내부 패키지**(cross-spawn, picomatch 등)였다.
  운영 컨테이너는 `node server.js`만 실행하므로 런타임 단계에서 npm·corepack·yarn을 지워 0건이 됐다.
- `npm audit --omit=dev`: 0건.
- CI: `.github/workflows/security.yml`(PR·main·매주 월요일), Dependabot(`.github/dependabot.yml`: Gradle·npm·Docker·Actions 주간/월간).

### 10. 백업 속 개인정보

문의 파기·3년 자동 삭제 후에도 백업에는 보관 기간(매일 14일, 매월 6개월) 동안 남는다. 개인정보 처리방침에 적거나, 기간을 줄인다.

## 다른 작업(관리자 기능 개발)에 넘길 사항

기능 코드는 이 PR에서 고치지 않았다. 아래는 해당 작업에서 처리하면 좋은 것들이다.

1. **새 관리자 API**는 `/api/admin/` 아래에 두면 `AdminEndpointSecurityTests`가 자동으로 인증을 검사한다. 로그인 전 공개가 필요한 관리자 경로가 생기면 테스트의 `PUBLIC_ADMIN_PATHS`와 `SecurityConfig`를 함께 고친다.
2. **외부 리소스**(지도 iframe, 외부 폰트, 분석 스크립트, 동영상)를 화면에 넣으면 CSP에 출처를 추가해야 한다 (`nginx/prod/snippets/security-headers.conf`).
3. 관리자 입력 중 **URL 칸**(구축사례 링크, SNS 링크 등)을 새로 만들면 팝업처럼 `http(s)://` 또는 `/`로 시작하는지 백엔드에서 검사한다 (`javascript:` 차단).
4. 관리자 입력 **리치 텍스트**를 새로 쓰면 공지처럼 백엔드 sanitizer를 거쳐 저장한다.
5. 문의 폼의 "처리방침 링크 연결 예정" 문구와 푸터 "개인정보처리방침" 링크(지금 `/#contact`)를 실제 처리방침 페이지로 연결한다.
6. (낮음) GIF·작은 WebP도 다시 인코딩하거나 메타데이터를 지우면 원본의 위치 정보 등이 공개되는 일을 막을 수 있다 (`ImageProcessor`).

## 이번에 확인하지 못한 것

- 실제 도메인이 없어 **Let's Encrypt 발급·갱신은 실제로 해 보지 못했다.** 임시 인증서로 HTTPS 설정·HTTP 전용 시작→인증서 생기면 HTTPS 자동 켜기는 확인했다. 첫 설치 때 `--staging`으로 먼저 시험한다.
- **GitHub Actions 배포 워크플로**는 저장소 Secrets가 없어 실행해 보지 못했다 (actionlint 문법 검사만 통과). 배포 스크립트 자체는 로컬 레지스트리로 첫 배포·재배포·잘못된 태그·이미지 교체까지 확인했다.
