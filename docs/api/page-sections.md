# 화면 섹션 문구 (page_section)

메인·회사소개처럼 **디자인 위치가 고정된 문구 묶음**은 `page_section` 테이블에 섹션 하나당 한 행으로 저장한다. 목록형 콘텐츠(협력 기관, 연혁, 사업영역, 솔루션, 구축사례, 공지, 팝업)는 각자의 테이블을 쓰며 여기에 넣지 않는다.

- API: `GET /api/public/pages/{pageKey}/sections`, `PUT /api/admin/pages/{pageKey}/sections/{sectionKey}`
- 허용하는 `sectionKey`는 아래 표에 있는 것뿐이다. 다른 키는 서버가 400으로 거부한다.
- 섹션 행이 없거나 숨김이면 공개 API 응답에서 빠진다. 화면은 해당 섹션을 그리지 않는다.
- 초기 문구는 시안(`design/`)의 내용을 기준으로 6단계(화면 이전)에서 시드 마이그레이션으로 넣는다.

## 공통 구조

모든 섹션은 같은 구조를 쓰고, 섹션마다 필요한 칸만 채운다. `LT`는 `{"ko": "...", "en": "..."}`.

```jsonc
{
  "eyebrow": LT,          // 제목 위 작은 문구 (예: "Business")
  "title":   LT,          // 섹션 제목
  "lead":    LT,          // 설명 문단
  "imageId": 123,         // 대표·배경 이미지 (media_file.id), 없으면 생략
  "items": [              // 카드·단계·통계 등 반복 항목
    {
      "label":       LT,  // 번호·영문 라벨 (예: "STEP 01", "PLAN")
      "title":       LT,
      "description": LT,
      "value":       "45",       // 통계 숫자 (overview)
      "unit":        LT,         // 통계 단위 (예: "개월")
      "imageId":     456,
      "subImageId":  457,        // business 슬라이드의 작은 화면 사진 (없으면 imageId를 씀)
      "link":        "/business/genai",   // 내부 경로(/로 시작) 또는 https:// 주소
      "points": [ { "title": LT, "description": LT } ]  // 슬라이드 안의 하위 항목
    }
  ],
  "cta": { "label": LT, "link": "/contact" }   // 버튼
}
```

검증 규칙 (서버)

- 문자열 길이: `eyebrow` 100자, `title` 200자, `lead`·`description` 1,000자, `label` 50자
- `items` 최대 개수는 아래 표의 값
- `link`는 `/` 또는 `https://`로 시작
- `imageId`는 존재하는 이미지여야 하며, 저장 시 `media_usage`(`owner_type=PAGE_SECTION`)에 기록한다
- HTML은 저장하지 않는다. 줄바꿈은 `\n`으로 저장하고 화면에서 `<br>`로 바꾼다
- 강조(시안의 색 글자)는 `**글자**`로 저장하고 화면에서 `<em>`으로 바꾼다. 예: 메인 첫 화면 제목 `데이터 준비부터 **AI 답변까지**,` (프론트엔드 이식 때 추가, 관리자 화면 안내 문구에 반영 필요)

## 섹션 목록

### pageKey = `common`

| sectionKey | 시안 위치 | 쓰는 칸 | items 최대 |
| --- | --- | --- | --- |
| `contact-cta` | 메인 10-contact 상단, 회사소개 11-cta | eyebrow, title, lead, cta | 0 |

### pageKey = `home` (메인)

화면 순서대로 적는다 (시안 2 v16, V8). 사업영역 카드·제품 목록의 이름과 링크는 상단 메뉴(`components/common/Header.js`)와 같은 고정 문구라
DB 에 두지 않고 `components/home/v16/menu.js` 에 둔다. 메뉴 이름을 바꾸면 두 파일을 함께 바꾼다.

| sectionKey | 시안 위치 | 쓰는 칸 | items 최대 |
| --- | --- | --- | --- |
| `hero` | 첫 화면 사진 슬라이드 (6초 간격, 첫 장 제목이 h1) | imageId(공통 배경), items(label=작은 영문 제목, title=큰 한글 제목, description, imageId=슬라이드 사진) — 사진이 없으면 공통 배경, 그것도 없으면 기본 사진. 버튼·바로가기는 메뉴 이름과 같은 고정 문구 | 5 |
| `overview` | 실적 수치 (TRACK RECORD, 앞 4개) | eyebrow, title, lead, items(value, unit, label), chartTitle(안 보임) | 6 |
| `partners` | 실적 수치 아래 협력 기관 로고 두 줄 (로고는 협력 기관 표, 제목은 화면 읽기용) | title | 0 |
| `areas` | 사업영역 사진 카드 5장 — 이름·링크는 메뉴, 소개는 사업영역 표의 요약(lead) | eyebrow, title, lead, items(imageId — 사업영역 순서대로 카드 사진, 없으면 기본 사진) | 5 |
| `suite` | 솔루션 (PRODUCT) 8층 판 — 이름·기능·묶음은 메뉴, 그림·설명(background)·특징(장점 앞 3개)은 솔루션 표 | eyebrow, title, lead | 0 |
| `try` | AI 답변 체험 (LIVE DEMO) — 추천 질문·예시 답변은 화면 코드의 고정 문구, 모델 호출 없음 | eyebrow, title, lead | 0 |
| `figures` | 회사 수치 엇갈린 카드 (6개) | eyebrow, title, lead, note(작은 안내), imageId(안 보임), items(value, unit, label) | 6 |
| `cert` | 인증·특허 | eyebrow, title, lead, items(title, sub) — 항목이 없으면 섹션을 그리지 않음 | 12 |
| `cases` | 주요 프로젝트 — 메인 구축사례 `MAJOR` 앞 2개는 사진 카드, 나머지는 기관 이름 | eyebrow, title, lead | 0 |
| `news` | 퓨처AI 소식 — 최근 공지사항 6개 사진 카드 (없으면 [예시]) | eyebrow, title, lead | 0 |
| `clients`·`business`·`showcase`·`featured`·`security`·`process` | 지금 시안 2 v16 화면에는 안 보임 (값은 남겨 둠) | 이전과 같음 | — |

### pageKey = `company` (회사소개)

| sectionKey | 시안 위치 | 쓰는 칸 | items 최대 |
| --- | --- | --- | --- |
| `page-hero` | 01-page-hero | title, lead, imageId | 0 |
| `about` | 03-about | eyebrow, title, lead, items(label, value) — 회사명·설립일·대표·인력 | 6 |
| `principles` | 04-principles | eyebrow, title, lead, items(label, title, description, imageId) | 4 |
| `vision` | 05-vision | eyebrow, title, lead, items(title, label, description) — 핵심가치 | 6 |
| `history` | 06-history 제목 (항목은 연혁 표) | eyebrow, title, lead | 0 |
| `process` | 07-process | eyebrow, title, lead, items(label, title, description) | 6 |
| `photo-band` | 08-photo-band | items(title, imageId) | 4 |
| `core-business` | 09-core-business | title, lead, items(title, description, points, link) | 6 |
| `partners` | 10-partners 제목 | title | 0 |

### pageKey = `business`, `solution`, `case`, `notice`

| sectionKey | 쓰는 칸 |
| --- | --- |
| `page-hero` | title, lead, imageId — 각 서브 화면 상단 |

## 코드에 고정하는 것 (관리자 편집 대상 아님)

- 메뉴명, 버튼 문구, 폼 라벨·오류 메시지 등 UI 문구 → 프론트엔드 번역 파일
- 메인 최상단 체험 콘솔(01-try)의 시나리오·처리 과정 예시
- 솔루션 통합 아키텍처 구성도, 제품별 구성도·흐름 그림
- 아이콘 SVG 모양 (사업영역 카드의 `icon` 값은 정해진 이름 중에서 고른다)
