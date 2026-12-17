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
    ko: "업무·지식",
    en: "Work & Knowledge",
    items: [
      {
        slug: "flux",
        name: "FLUX",
        ko: "AI 업무 자동화 워크플로",
        en: "AI Workflow Automation",
      },
      {
        slug: "atlas",
        name: "ATLAS",
        ko: "사내 지식 통합 허브",
        en: "Enterprise Knowledge Hub",
      },
      {
        slug: "prism",
        name: "PRISM",
        ko: "AI 데이터 분석·인사이트",
        en: "AI Data Analytics & Insight",
      },
      {
        slug: "relay",
        name: "RELAY",
        ko: "지능형 협업 플랫폼",
        en: "Intelligent Collaboration Platform",
      },
    ],
  },
  {
    code: "AI",
    ko: "지능형 운영",
    en: "Intelligent Operations",
    items: [
      {
        slug: "scout",
        name: "SCOUT",
        ko: "실시간 모니터링·알림",
        en: "Real-time Monitoring & Alert",
      },
      {
        slug: "sage",
        name: "SAGE",
        ko: "AI 의사결정 지원",
        en: "AI Decision Support",
      },
      {
        slug: "pilot",
        name: "PILOT",
        ko: "자율 운영 어시스턴트",
        en: "Autonomous Operation Assistant",
      },
    ],
  },
  {
    code: "SERVICE",
    ko: "보안·접근",
    en: "Security & Access",
    items: [
      {
        slug: "gate",
        name: "GATE",
        ko: "보안 AI 접근 제어",
        en: "Secure AI Access Control",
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
