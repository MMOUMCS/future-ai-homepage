// 메인 화면 카드·목록에 쓰는 메뉴 이름. 상단 메뉴(components/common/Header.js 의 MENU)와 글자 하나까지 같아야 한다.
// Header.js 는 메인과 같은 파일로 유지하므로 여기서 가져오지 않고 같은 값을 둔다. 메뉴 이름을 바꾸면 두 곳을 함께 바꾼다.

/** 사업영역 (Header MENU[0].sub). photo: 관리자 사진이 없을 때 쓰는 기본 사진, label: 카드의 작은 영문 */
export const BUSINESS = [
  {
    slug: "genai",
    href: "/business/genai",
    ko: "생성형 AI",
    en: "Generative AI",
    label: "GENERATIVE AI",
    photo: "biz1",
  },
  {
    slug: "data",
    href: "/business/data",
    ko: "데이터 플랫폼·빅데이터",
    en: "Data Platform & Big Data",
    label: "DATA PLATFORM",
    photo: "biz2",
  },
  {
    slug: "aidata",
    href: "/business/aidata",
    ko: "AI 데이터 구축·분석",
    en: "AI Data",
    label: "AI DATA",
    photo: "biz3",
  },
  {
    slug: "predict",
    href: "/business/predict",
    ko: "예측·분석 AI",
    en: "Predictive AI",
    label: "PREDICTIVE AI",
    photo: "biz5",
  },
  {
    slug: "ax",
    href: "/business/ax",
    ko: "AX 컨설팅·업무혁신",
    en: "AX Consulting",
    label: "AX CONSULTING",
    photo: "biz4",
  },
];

/** 솔루션 묶음 (Header MENU[1].groups). 제품 이름·기능 문구도 메뉴와 같다. */
export const SOLUTION_GROUPS = [
  {
    code: "DATA",
    ko: "데이터 기반",
    en: "Data Foundation",
    items: [
      {
        slug: "flux",
        name: "FLUX",
        ko: "데이터 수집·작업 관리",
        en: "Data Collection & Job Management",
      },
      {
        slug: "atlas",
        name: "ATLAS",
        ko: "메타데이터·카탈로그 관리",
        en: "Metadata & Catalog Management",
      },
      {
        slug: "prism",
        name: "PRISM",
        ko: "데이터 품질 진단",
        en: "Data Quality Diagnostics",
      },
      {
        slug: "relay",
        name: "RELAY",
        ko: "데이터 파이프라인 관리",
        en: "Data Pipeline Management",
      },
    ],
  },
  {
    code: "AI",
    ko: "AI 활용",
    en: "AI Application",
    items: [
      {
        slug: "scout",
        name: "SCOUT",
        ko: "문서 기반 검색 증강 생성(RAG)",
        en: "Document-based RAG",
      },
      {
        slug: "sage",
        name: "SAGE",
        ko: "업무 특화 LLM 모델",
        en: "Domain-Specific LLM",
      },
      {
        slug: "pilot",
        name: "PILOT",
        ko: "LLM 배포·운영 관리(LLMOps)",
        en: "LLM Deployment & Operations (LLMOps)",
      },
    ],
  },
  {
    code: "SERVICE",
    ko: "서비스 연계",
    en: "Service Link",
    items: [
      {
        slug: "gate",
        name: "GATE",
        ko: "API 게이트웨이",
        en: "API Gateway",
      },
    ],
  },
];

/** 솔루션 메뉴 맨 아래 "전체 보기" (Header MENU[1].foot) */
export const SUITE_ALL = {
  href: "/solution/suite",
  ko: "Future AI Suite 전체 보기",
  en: "View all of Future AI Suite",
};
