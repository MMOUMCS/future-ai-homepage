// 시안의 기본 그림. 관리자에서 사진을 올리지 않은 칸에 대신 보여 준다 (lib/api/public.js 에서 채움).
// 초기 데이터(backend V5__seed_content.sql)에는 이미지가 없으므로, 사진을 올리기 전까지 화면이 시안과 같게 보이도록 한다.
// 목록 항목은 순서(번호)로, 사업영역·솔루션은 주소 이름(slug)으로, 메인 구축사례 카드는 기관명으로 찾는다.
// 외부(unsplash) 사진은 시안에 쓰인 그대로이며, 운영 전 자체 사진으로 바꾸는 것을 권장한다.

/** 메인 사업 소개 슬라이드: 큰 사진, 작은 사진, 사진이 없을 때의 배경 그림 */
export const homeBusiness = [
  {
    image:
      "https://images.unsplash.com/photo-1655393001768-d946c97d6fd1?q=80&w=2076&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=NHwxMjA3fDA%3D",
    subImage:
      "https://images.unsplash.com/photo-1551288049-bebda4e38f71?auto=format&fit=crop&w=500&q=80",
    scenes: ["ai", "ai"],
  },
  {
    image:
      "https://images.unsplash.com/photo-1550751827-4bd374c3f58b?q=80&w=1740&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=NHwxMjA3fDA%3D",
    subImage:
      "https://images.unsplash.com/photo-1517694712202-14dd9538aa97?auto=format&fit=crop&w=500&q=80",
    scenes: ["server", "ai"],
  },
  {
    image:
      "https://images.unsplash.com/photo-1742459785723-667110cf8326?q=80&w=986&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=NHwxMjA3fDA%3D",
    subImage:
      "https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?auto=format&fit=crop&w=500&q=80",
    scenes: ["office", "office"],
  },
];

/** 회사소개 사진 (관리자 [사진 띠] 순서대로: 1번째는 비전 아래, 2번째는 핵심사업 위). 관리자 사진이 없을 때 쓴다. */
export const companyPhotoBand = [
  { url: "/assets/images/home/v16/sub-case.jpg", alt: "회사 건물 전경" },
  { url: "/assets/images/home/v16/biz4.jpg", alt: "회사 건물 앞 풍경" },
  {
    url: "https://images.unsplash.com/photo-1516321318423-f06f85e504b3?auto=format&fit=crop&w=1000&q=80",
    alt: "디지털 업무 환경",
  },
];

/** 연혁 사진 (연도별) */
export const historyYears = [2008, 2021, 2023, 2024, 2025, 2026];
export const historyImage = (year) =>
  historyYears.includes(year)
    ? `/assets/images/company/history-${year}.jpg`
    : null;

/** 솔루션 제품 그림 */
export const solutionSlugs = [
  "flux",
  "atlas",
  "prism",
  "relay",
  "scout",
  "sage",
  "pilot",
  "gate",
];
export const solutionImage = (slug) =>
  solutionSlugs.includes(slug)
    ? `/assets/images/solution/products/${slug}.png`
    : null;

/** 사업영역 배너와 특장점 카드 사진 */
export const businessAreas = {
  genai: {
    banner:
      "https://images.unsplash.com/photo-1684369175809-f9642140a1bd?q=80&w=1842&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=NHwxMjA3fDA%3D",
    whyCards: [
      "/assets/images/business/genai-feature-1.webp",
      "/assets/images/business/genai-feature-2.webp",
      "/assets/images/business/genai-feature-3.webp",
      "/assets/images/business/genai-feature-4.webp",
    ],
  },
  data: {
    banner:
      "https://images.unsplash.com/photo-1706263085333-653485333e47?q=80&w=1932&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=NHwxMjA3fDA%3D",
    whyCards: [null, null, null, null],
  },
  aidata: {
    banner: "/assets/images/business/aidata-banner.webp",
    whyCards: [null, null, null, null],
  },
  predict: {
    banner:
      "https://images.unsplash.com/photo-1675000971728-32e5470fb1c0?q=80&w=1770&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=NHwxMjA3fDA%3D",
    whyCards: [null, null, null, null],
  },
  ax: {
    banner: "/assets/images/business/ax-banner.webp",
    whyCards: [null, null, null, null],
  },
};

/** 메인 구축사례 카드 사진 (종류 → 기관명 → 사진) */
export const homeCases = {
  FEATURED: {
    "치안 기관":
      "https://images.unsplash.com/photo-1744211126138-598ae769811d?q=80&w=774&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=NHwxMjA3fDA%3D",
    사법기관:
      "https://images.unsplash.com/photo-1589829545856-d10d557cf95f?auto=format&fit=crop&w=900&q=80",
    "세무 행정기관":
      "https://images.unsplash.com/photo-1772588627342-5ec373e236d8?q=80&w=1740&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=NHwxMjA3fDA%3D",
    "입법 지원기관":
      "https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?auto=format&fit=crop&w=900&q=80",
    "지역 교육청":
      "https://images.unsplash.com/photo-1758691737182-d42aefd6dee8?q=80&w=1932&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=NHwxMjA3fDA%3D",
    "환경 공공기관":
      "https://images.unsplash.com/photo-1758691737138-7b9b1884b1db?q=80&w=1932&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=NHwxMjA3fDA%3D",
    "국방 데이터센터":
      "https://images.unsplash.com/photo-1651026007147-89d5df776975?q=80&w=1740&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=NHwxMjA3fDA%3D",
    "보건의료 심사기관":
      "https://images.unsplash.com/photo-1758691463331-2ac00e6f676f?q=80&w=1932&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=NHwxMjA3fDA%3D",
  },
  MAJOR: {
    사법기관:
      "https://images.unsplash.com/photo-1589829545856-d10d557cf95f?auto=format&fit=crop&w=800&q=80",
    "세무 행정기관":
      "https://images.unsplash.com/photo-1772588627342-5ec373e236d8?q=80&w=1740&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=NHwxMjA3fDA%3D",
    "입법 지원기관":
      "https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?auto=format&fit=crop&w=800&q=80",
    "지역 교육청":
      "https://images.unsplash.com/photo-1758691737182-d42aefd6dee8?q=80&w=1332&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=NHwxMjA3fDA%3D",
    "환경 공공기관":
      "https://images.unsplash.com/photo-1758691737138-7b9b1884b1db?q=80&w=1932&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=NHwxMjA3fDA%3D",
    "국방 데이터센터":
      "https://images.unsplash.com/photo-1651026007147-89d5df776975?q=80&w=1740&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=NHwxMjA3fDA%3D",
    "보건의료 심사기관":
      "https://images.unsplash.com/photo-1758691463331-2ac00e6f676f?q=80&w=1932&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=NHwxMjA3fDA%3D",
    "치안 기관":
      "https://images.unsplash.com/photo-1744211126138-598ae769811d?q=80&w=774&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=NHwxMjA3fDA%3D",
    "도시 방재센터":
      "https://images.unsplash.com/photo-1606613640173-f2368a6c1f8a?q=80&w=928&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=NHwxMjA3fDA%3D",
    "연금 공단":
      "https://images.unsplash.com/photo-1758691031455-9ce2e45f11f4?q=80&w=1332&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=NHwxMjA3fDA%3D",
  },
};
