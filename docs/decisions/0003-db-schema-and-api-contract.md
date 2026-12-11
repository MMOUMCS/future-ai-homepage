# 0003. DB 스키마와 API 계약

- 상태: 확정 (구현 중 바뀌는 부분은 PR에서 이 문서와 함께 수정)
- 결정일: 2026-12-01
- 관련 파일
  - 스키마: `backend/src/main/resources/db/migration/V2__create_content_schema.sql`
  - API 명세: `docs/api/openapi.yaml` (OpenAPI 3.1)
  - 화면 섹션 구조: `docs/api/page-sections.md`

## 1. 다국어 저장 방식 (0001 Q1 해소)

오너 확정(2026-12-01): **관리자에서 편집하는 항목은 한/영 입력칸을 함께 두고, 영문이 비면 한글로 대체 표시한다. 메뉴명·버튼 등 고정 문구만 코드에 둔다.**

- 테이블 컬럼: `title_ko`(필수) + `title_en`(선택, NULL 허용)
- JSONB 안: `{"ko": "...", "en": "..."}`
- 대체 표시는 **공개 API가 처리**한다. 응답의 `en`이 비어 있으면 `ko` 값을 채워 보낸다. 화면은 받은 값을 그대로 쓴다.
- 원본 시안처럼 페이지 이동 없이 KO/EN을 바꿀 수 있도록 공개 API는 두 언어를 함께 내려준다.
- 고유명사(제품명 FLUX 등)와 관리용 이름(팝업 제목)은 한 칸만 둔다.

## 2. 테이블 구성 원칙

| 구분 | 저장 방식 | 이유 |
| --- | --- | --- |
| 관리자가 추가·삭제·정렬하는 목록 (협력 기관, 연혁, 사업영역, 솔루션, 구축사례, 공지, 팝업, 문의) | 각자 테이블 | 검색·정렬·참조 무결성이 필요 |
| 화면 고정 위치의 문구 묶음 (메인·회사소개 섹션) | `page_section` 한 테이블 + JSONB | 섹션마다 테이블을 만들면 20개 이상이 되어 유지보수가 어려움. 구조는 서버 DTO가 검증 |
| 목록 항목 안의 반복 칸 (사업영역 카드, 솔루션 기능 목록) | 해당 행의 `content` JSONB | 따로 조회하지 않고 항상 부모와 함께 읽고 씀 |

## 3. 테이블 요약 (19개)

| 영역 | 테이블 |
| --- | --- |
| 관리자 | `admin_account`, `admin_login_history`, `admin_audit_log` |
| 설정 | `site_setting` (행 1개 고정: 회사 정보, 문의 알림 메일) |
| 이미지 | `media_file`, `media_usage` |
| 메인·회사소개 문구 | `page_section` |
| 회사소개 | `company_history`, `partner` |
| 솔루션 | `solution` |
| 사업영역 | `business_area`, `business_area_solution` |
| 구축사례 | `project_case_category`(분류 4개 고정 코드), `project_case`, `project_case_solution` |
| 공지 | `notice` |
| 팝업 | `popup` |
| 문의 | `inquiry` |
| SEO | `seo_page` (화면 8개 고정 키, `default`는 기본값) |

## 4. 관리자 계정·보안

- 계정 1개 공유. `admin_account`에 실패 횟수와 잠금 시각을 둔다 (5회 실패 시 15분 잠금).
- 공유 계정이라 사람 단위 추적이 불가하므로 `admin_login_history`(시도마다 IP·브라우저)와 `admin_audit_log`(생성·수정·삭제)를 남긴다.
- 최초 계정은 마이그레이션에 넣지 않는다. 운영 환경 변수(`ADMIN_INITIAL_USERNAME`, `ADMIN_INITIAL_PASSWORD`)로 최초 기동 때 한 번 만들고, 첫 로그인 후 비밀번호를 바꾼다.
- 인증: HttpOnly 세션 쿠키 + CSRF 토큰. 관리자 API는 `/api/admin/**`에서 서버가 인증을 강제한다.
- 비밀번호 규칙: 10자 이상, 영문·숫자·특수문자 모두 포함. BCrypt로 저장.
- 비밀번호를 바꾸면 지금 세션만 유지되고 다른 세션은 다음 요청에서 로그아웃된다 (세션에 저장한 비밀번호 변경 시각과 DB 값을 비교).
- 세션은 서버 메모리에 둔다. 백엔드를 재시작하면 관리자가 다시 로그인해야 한다 (서버 한 대 운영이라 별도 세션 저장소는 두지 않음).
- 없는 아이디로 로그인해도 응답 문구와 처리 시간이 같도록 해, 아이디 존재 여부가 드러나지 않게 한다.

## 5. 공지 본문 (리치 에디터)

- 에디터가 만든 HTML을 받아 **서버에서 허용 목록 방식으로 정화한 뒤 저장**한다. 화면은 저장된 값을 그대로 출력한다.
- 허용 태그(초안): `p br strong b em i u s h2 h3 h4 ul ol li blockquote a img table thead tbody tr th td hr`
- 허용 속성: `a[href]`(`http`, `https`, `mailto`, `/`로 시작), `a[target=_blank]`(저장 시 `rel="noopener noreferrer"` 추가), `img[src, alt, width, height]`(`/uploads/`로 시작하는 주소만)
- 제거: `script`, `style`, `iframe`, 모든 `on*` 속성, `javascript:` 주소, 인라인 `style`
- 본문에 들어간 이미지는 저장할 때 `media_usage`(`owner_type=NOTICE`)에 기록해 삭제되지 않게 한다.
- 정화 라이브러리와 에디터 선정은 공지 기능 개발(7단계)에서 한다. 후보: 서버 OWASP Java HTML Sanitizer.

## 6. 이미지

- 파일은 `uploads` 볼륨의 `yyyy/MM/{UUID}.{확장자}`, 메타데이터는 `media_file`.
- 콘텐츠는 이미지를 `media_file.id`로 참조한다. 컬럼 참조는 FK(`ON DELETE RESTRICT`), JSONB·공지 본문 참조는 `media_usage`로 기록한다. 둘 중 하나라도 있으면 삭제할 수 없다(409).
- 10MB 제한은 Spring(파일 10MB·요청 11MB), 서비스 검사, DB CHECK에서 막고, Nginx는 요청 11MB로 맞춘다. 긴 변이 2560px를 넘으면 줄여서 저장하고, 원본은 보관하지 않는다.
- **SVG는 받지 않는다** (5단계 확정). 스크립트를 품을 수 있어 정화가 필요한데, 회사 사이트에서 관리자가 SVG를 올릴 일이 드물어 위험 대비 이득이 작다. 로고는 PNG로 올린다.
- 형식 판별은 파일 앞부분(시그니처)으로 하고, 실제로 이미지로 읽히는지까지 확인한다. 5천만 화소를 넘으면 해석 전에 거부한다(압축 폭탄 방지).
- JPEG·PNG는 항상 다시 저장해 EXIF(촬영 위치 등)를 지운다. 이때 휴대폰 사진의 회전 정보(EXIF Orientation)를 먼저 반영한다.
- WebP는 Java가 저장을 지원하지 않아, 2560px 이하면 원본 그대로 두고 넘으면 JPEG(투명하면 PNG)로 바꿔 저장한다. GIF는 애니메이션을 지키려고 그대로 저장한다.
- 추가 라이브러리: TwelveMonkeys `imageio-webp`(WebP 읽기), `metadata-extractor`(EXIF 회전 정보 읽기).

## 7. 문의

- 서버가 `privacy_consent = true`가 아니면 거부하고, DB에도 CHECK로 막는다. 동의 시각과 처리방침 버전을 함께 저장한다.
- 보관: 접수 후 3년이 지나면 매일 새벽 스케줄러가 삭제한다(`created_at` 인덱스 사용). 관리자 화면에서 즉시 파기도 가능.
- 스팸 방지: IP당 10분에 5건 제한 + 숨김 입력칸(honeypot). 필요하면 CAPTCHA를 나중에 추가.
- 알림 메일: 접수는 메일 성공 여부와 상관없이 완료한다. `notify_status`로 발송 결과를 남기고 실패 건은 관리자 화면에 표시한다. 발송 계정(SMTP)은 0001 Q2로 남아 있다.

## 8. API 규칙

- 경로: 공개 `/api/public/**`, 관리자 `/api/admin/**`
- 오류: RFC 9457 Problem Details (Spring 기본 `ProblemDetail` 사용), 입력 오류는 `errors[{field, message}]`
- 목록: `page`(0부터), `size`(기본 10, 최대 100) → `{items, page, size, totalElements, totalPages}`
- 정렬 변경: `PUT /api/admin/{목록}/order` 에 전체 id를 순서대로 보낸다.
- 명세 검사: `npx @redocly/cli@2 lint docs/api/openapi.yaml --config docs/api/redocly.yaml`

## 9. 이번에 하지 않은 것

- JPA 엔티티와 API 구현: 영역별 기능 개발(5·7단계)에서 테이블 단위로 추가한다.
- 초기 콘텐츠 데이터: 화면 이전(6단계)에서 시안 문구를 시드 마이그레이션으로 넣는다.
- 공지 첨부파일(PDF 등): 요구사항에 없어 제외. 필요하면 새 결정으로 추가한다.
