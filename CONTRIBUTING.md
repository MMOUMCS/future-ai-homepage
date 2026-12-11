# 개발 규칙

## 브랜치 전략 (GitHub Flow)

- `main`은 항상 빌드·실행 가능한 상태를 유지합니다. `main`에 직접 푸시하지 않습니다.
- 작업은 `main`에서 짧게 브랜치를 따서 PR로 합칩니다. 브랜치는 며칠 안에 머지하는 것을 목표로 합니다.
- 브랜치 이름: `종류/짧은-설명` (영문 소문자, 하이픈)

| 종류 | 용도 | 예시 |
| --- | --- | --- |
| `feat/` | 새 기능 | `feat/notice-admin-api` |
| `fix/` | 버그 수정 | `fix/popup-close-cookie` |
| `refactor/` | 동작 변화 없는 구조 개선 | `refactor/inquiry-service` |
| `docs/` | 문서 | `docs/deploy-guide` |
| `chore/` | 빌드·설정·의존성 | `chore/upgrade-next` |
| `test/` | 테스트만 추가 | `test/notice-repository` |

`design/` 폴더의 원본 시안은 참고 자료입니다. 화면 이전 작업에서 읽기만 하고 수정하지 않습니다.

## 커밋 메시지 (Conventional Commits)

```
<종류>(<범위>): <요약>

<본문: 무엇을, 왜 (선택)>
```

- 종류: `feat`, `fix`, `refactor`, `docs`, `chore`, `test`, `style`(포맷만)
- 범위: `frontend`, `backend`, `db`, `infra`, `docs`, `design` 중 하나 (생략 가능)
- 요약은 한국어로, 50자 안팎, 마침표 없이 씁니다.
- 예시
  - `feat(backend): 공지사항 목록 조회 API 추가`
  - `fix(frontend): 팝업 '오늘 하루 열지 않기'가 유지되지 않는 문제 수정`
  - `chore(infra): PostgreSQL 이미지 17.7로 갱신`
- 한 커밋에는 한 가지 변경만 담습니다. 포맷 변경과 기능 변경을 섞지 않습니다.

## Pull Request

1. PR 제목은 커밋 메시지 규칙과 같은 형식으로 씁니다. (squash 머지 시 그대로 커밋 메시지가 됩니다)
2. 본문은 [PR 템플릿](.github/pull_request_template.md)을 채웁니다. 화면 변경이 있으면 스크린샷을 붙입니다.
3. 올리기 전에 로컬에서 빌드·테스트를 실행합니다. (README의 "빌드와 테스트")
4. CI 5개 작업이 모두 통과하고 리뷰어 1명 이상 승인한 뒤 **Squash and merge**로 머지합니다. 머지한 브랜치는 삭제합니다.
5. PR은 작게 유지합니다. 400줄(자동 생성 파일 제외)을 넘으면 나눌 수 있는지 먼저 검토합니다.
6. DB 마이그레이션, 관리자 인증·권한, 파일 업로드를 바꾸는 PR은 본문에 영향 범위를 반드시 적습니다.

## 저장소 설정 (관리자가 GitHub에서 한 번 설정)

Settings → Branches → `main` 브랜치 보호 규칙(또는 Rulesets)

- Require a pull request before merging (승인 1명)
- Require status checks to pass: `Backend (build + test)`, `Frontend (lint + build)`, `API spec (OpenAPI lint)`, `Flyway (applied migrations unchanged)`, `Docker images build`
- Settings → General → Pull Requests: **Allow squash merging**만 켜고, **Automatically delete head branches** 켜기

## 코드 규칙

### 공통
- 들여쓰기·줄바꿈은 `.editorconfig`를 따릅니다. (Java 4칸, 그 외 2칸, LF)
- 비밀번호·API 키·운영 주소는 코드와 Git에 넣지 않고 환경 변수로 주입합니다. 새 변수는 `.env.example`과 README에 추가합니다.
- 꼭 필요하지 않은 라이브러리는 추가하지 않습니다. 추가할 때는 PR 본문에 이유를 적습니다.

### Backend
- 패키지는 기능(도메인) 단위로 나눕니다. 예: `com.futureai.homepage.notice` 아래에 `NoticeController`, `NoticeService`, `NoticeRepository`, `Notice`, `dto/`
- 공통 코드는 `com.futureai.homepage.common` 아래에 둡니다. (예외 처리, 응답 형식, 보안 설정)
- Entity를 API 응답으로 직접 내보내지 않고 DTO로 변환합니다. 요청 DTO는 Bean Validation으로 검증합니다.
- 트랜잭션 경계는 Service 계층에 둡니다. (`@Transactional`)
- API 경로: 공개 `/api/public/**`, 관리자 `/api/admin/**`. 관리자 API는 서버에서 반드시 인증을 검사합니다. 프론트엔드 화면 보호만으로는 보안이 되지 않습니다.
- 테스트: 리포지토리·통합 테스트는 Testcontainers PostgreSQL을 사용합니다. H2로 대체하지 않습니다.

### API 계약
- API를 추가·변경할 때는 `docs/api/openapi.yaml`을 같은 PR에서 함께 고친다. 프론트엔드와 백엔드는 이 명세를 기준으로 작업한다.
- 메인·회사소개 섹션 문구 구조를 바꾸면 `docs/api/page-sections.md`도 함께 고친다.

### DB 마이그레이션 (Flyway)
- 스키마 변경은 오직 Flyway 파일로 합니다. JPA `ddl-auto`는 `validate`로 고정합니다.
- 파일 위치: `backend/src/main/resources/db/migration/`
- 파일 이름: `V<번호>__<설명>.sql` (밑줄 2개, 설명은 영문 snake_case). 예: `V2__create_notice.sql`
- **한 번이라도 `main`에 머지된 마이그레이션 파일은 수정·삭제하지 않습니다.** 고칠 것이 있으면 새 버전 파일을 추가합니다.
- 두 사람이 같은 번호를 만들면 늦게 머지하는 쪽이 번호를 올립니다.
- 테이블·컬럼 이름은 영문 snake_case, 시간은 `timestamptz`를 사용합니다.

### Frontend
- JavaScript(App Router)를 사용합니다. TypeScript는 쓰지 않습니다.
- 공개 페이지는 관리자 수정이 바로 반영되도록 빌드 시점에 데이터를 고정하지 않습니다. (동적 렌더링 또는 짧은 재검증)
- 관리자 화면(`/admin`)의 로그인 확인은 사용자 편의용이며, 실제 보호는 백엔드 API가 담당합니다.
- `frontend/AGENTS.md`는 Next.js가 자동으로 생성·갱신하는 파일입니다. 지우지 않습니다.

## 이슈와 결정 기록

- 설계나 정책이 정해지면 `docs/decisions/`에 번호를 붙여 기록합니다. (`0002-…md`)
- 이미 확정된 결정을 바꿀 때는 기존 문서를 고치지 않고 새 문서를 추가해 "이전 결정 대체"라고 적습니다.
