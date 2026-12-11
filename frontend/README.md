# 프론트엔드 (Next.js)

사용자 화면(시안 `design/site`, PR #1에서 그대로 옮김)과 관리자 화면(`/admin`, 시안 `design/admin`)을 함께 담은 Next.js 앱이다.

```bash
npm ci
npm run dev      # http://localhost:3000
npm run lint
npm run build
```

## 구조

| 경로 | 내용 |
| --- | --- |
| `app/(site)/` | 사용자 화면. `/`, `/company`, `/business/[slug]`, `/solution/[slug]`, `/case/[slug]`, `/notice`, `/notice/[id]` |
| `app/(admin)/admin/` | 관리자 화면. `/admin/login`, `/admin`(대시보드), `/admin/notices`, `/admin/popups`, `/admin/inquiries`, `/admin/settings` |
| `components/admin/`, `lib/admin/` | 관리자 화면 부품과 관리자 API 호출(CSRF 토큰 처리 포함) |
| `styles/admin/admin.css` | 관리자 시안 CSS |
| `components/common/` | 헤더·푸터·아이콘, 언어 전환(`Lang.js`), 화면 이동·스크롤 규칙(`Route.js`) |
| `components/home/`, `components/company/` | 메인·회사소개 섹션 |
| `components/sub/` | 사업영역·솔루션·구축사례·공지사항. 시안처럼 섀도 DOM 안에 그려 스타일이 섞이지 않게 한다 |
| `lib/api/public.js` | 서버 컴포넌트가 쓰는 공개 API(`docs/api/openapi.yaml`의 `/api/public/**`) 함수 |
| `lib/api/browser.js` | 브라우저에서 부르는 공개 API (공지 페이지 이동, 문의 보내기) |
| `lib/content/designDefaults.js` | 관리자가 이미지를 올리지 않은 칸에 쓰는 시안 이미지 기본값 (docs/decisions/0006 3절) |
| `lib/seo.js` | 화면별 SEO 값으로 `generateMetadata` 결과를 만든다 |
| `components/admin/ContentEditor.js` | 서버가 내려준 입력 틀(schema)로 JSON 내용 입력 칸을 그리는 관리자 편집기 |
| `styles/site/`, `styles/sub/*.shadow.css` | 시안 CSS 원본 (이미지 경로만 `/assets/images/`로 바꿈) |
| `public/assets/images/` | 시안 이미지 |

## API 연결 방법

연결 상태: **모든 화면이 백엔드에 연결됨.** 사이트 정보, 화면 문구, 협력 기관, 연혁, 사업영역, 솔루션, 구축사례, 메인 구축사례 카드, SEO, 공지, 팝업, 문의 접수.

`lib/api/public.js`가 `backendGet()`(lib/api/server.js)으로 공개 API를 부르고, 이미지가 빈 칸은 시안 기본값으로 채운다. 화면 컴포넌트는 응답 모양(`LocalizedText {ko, en}`, `PageMeta` 등)만 안다.
`backendGet()`은 읽은 값을 Next.js 서버 캐시에 두고, 관리자가 저장하면 바로 비운다(docs/decisions/0007). 조회수·노출 시간처럼 요청마다 읽어야 하는 값은 `backendGetFresh()`를 쓴다. 이 데이터를 쓰는 화면은 `<Suspense>` 안에 있어야 한다. 서버 주소는 `BACKEND_INTERNAL_URL`(기본 `http://localhost:8080`).

- 관리자가 고치는 문구는 `{ ko, en }`이고, 영어가 비면 한국어를 보여 준다 (`useT`).
- 화면에 고정된 글자(메뉴, 버튼, 표 머리글 등)는 코드에 둔다.
- `_design` 필드는 `lib/api/public.js`가 시안 기본값에서 붙인 화면 모양용 값이다 (API에 없음).
- 줄바꿈은 `\n`, 강조는 `**글자**` (`docs/api/page-sections.md`).

## 시안과 다른 점

| 내용 | 이유 |
| --- | --- |
| 주소가 `#biz-genai` 같은 해시에서 `/business/genai` 같은 경로로 바뀜. 회사소개 안 이동은 `/company#vision` | Next.js 라우팅, 화면별 제목·검색 노출 |
| 푸터 주소 `00` → 사이트 정보의 주소(`주소 입력 예정`) | 푸터와 회사소개가 같은 `site.address`를 쓴다 |
| 메인 구축사례 띠의 두 번째(반복용) 묶음 이미지가 첫 묶음과 같아짐 | 시안은 5장이 서로 달랐음. 같은 사례를 반복하는 장식이라 하나로 맞춤 |
| 문의 폼 입력 칸에 `name`, 최대 길이, 전화번호 형식 검사 추가 | API 요청 검증 규칙과 맞춤 |
| 문의 폼 안내 문구가 언어를 바꾸면 함께 바뀜 | 시안은 보낼 때 언어로 고정되어 있었음 |
| 서브 화면(사업영역·솔루션·구축사례·공지사항) 본문은 브라우저에서 그려짐 | 섀도 DOM은 서버에서 만들 수 없음. 검색 노출이 필요하면 후속 작업으로 바꾼다 |
| 구축사례 화면 영어 보기에서 분류 이름이 영어로 나옴 | 시안은 한글 이름만 있었음. DB 분류의 영문 이름(V2)을 씀 |
| 문의 폼에 봇 차단용 숨김 칸(`website`) 추가, 보내기 결과 문구(접수·입력 오류·요청 과다·실패) 표시 | 실제 접수 API 연결 (docs/decisions/0004 5절) |
