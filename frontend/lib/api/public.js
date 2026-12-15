// 사용자 화면(서버 컴포넌트)이 쓰는 공개 API(/api/public/**) 모음. docs/api/openapi.yaml 과 같은 이름·응답 모양을 쓴다.
// 브라우저에서 부르는 함수(공지 페이지 이동, 문의 보내기)는 lib/api/browser.js 에 있다.
//
// 값은 서버 캐시에 잠시 두고, 관리자가 저장하면 바로 비운다 (lib/api/server.js). 화면은 <Suspense> 안에서 그린다.
// 관리자에서 사진을 올리지 않은 칸은 시안의 기본 그림으로 채운다 (lib/content/designDefaults.js).
import { connection } from "next/server";
import * as D from "@/lib/content/designDefaults";
import { IS_DEMO, asset } from "@/lib/demo";
import { query } from "./browser";
import { ApiNotFoundError, backendGet, backendGetFresh, skipPrerenderAtBuild } from "./server";

/** 기본 그림 주소 → 이미지 값 (API Image 와 같은 모양) */
const designImage = (url, alt = "") => (url ? { id: null, url: asset(url), width: null, height: null, alt: { ko: alt, en: alt } } : null);

/** 404면 null */
async function getOrNull(path, get = backendGet) {
  try {
    return await get(path);
  } catch (e) {
    if (e instanceof ApiNotFoundError) return null;
    throw e;
  }
}

/** GET /api/public/site */
export async function getSite() {
  return backendGet("/api/public/site");
}

/** GET /api/public/pages/{pageKey}/sections — 섹션 키 → 내용 (노출 중인 것만) */
export async function getPageSections(pageKey) {
  const sections = await backendGet(`/api/public/pages/${encodeURIComponent(pageKey)}/sections`);
  if (pageKey === "home" && sections.business) {
    sections.business.items = sections.business.items.map((item, i) => {
      const d = D.homeBusiness[i];
      return {
        ...item,
        image: item.image ?? designImage(d?.image),
        subImage: item.subImage ?? designImage(d?.subImage),
        _design: { scenes: d?.scenes ?? [] },
      };
    });
  }
  if (pageKey === "company" && sections["photo-band"]) {
    sections["photo-band"].items = sections["photo-band"].items.map((item, i) => ({
      ...item,
      image: item.image ?? designImage(D.companyPhotoBand[i]?.url, D.companyPhotoBand[i]?.alt),
    }));
  }
  return sections;
}

/** GET /api/public/seo/{seoPageKey} — 빈 칸은 default 값. 실패해도 화면은 그린다. */
export async function getSeo(seoPageKey) {
  await skipPrerenderAtBuild();
  try {
    return await backendGet(`/api/public/seo/${encodeURIComponent(seoPageKey)}`);
  } catch (e) {
    console.error("seo unavailable", e);
    return null;
  }
}

/** GET /api/public/partners */
export async function listPartners() {
  return backendGet("/api/public/partners");
}

/** GET /api/public/company/history (연도 오름차순) */
export async function getCompanyHistory() {
  const history = await backendGet("/api/public/company/history");
  return history.map((h) => ({ ...h, image: h.image ?? designImage(D.historyImage(h.year)) }));
}

/** GET /api/public/business-areas */
export async function listBusinessAreas() {
  return backendGet("/api/public/business-areas");
}

/** GET /api/public/business-areas/{slug} — 없으면 null */
export async function getBusinessArea(slug) {
  const area = await getOrNull(`/api/public/business-areas/${encodeURIComponent(slug)}`);
  if (!area) return null;
  const d = D.businessAreas[area.slug];
  return {
    ...area,
    bannerImage: area.bannerImage ?? designImage(d?.banner, `${area.name.ko} 배너`),
    content: {
      ...area.content,
      whyCards: area.content.whyCards.map((card, i) => ({ ...card, image: card.image ?? designImage(d?.whyCards[i], card.title?.ko) })),
    },
  };
}

/** GET /api/public/solutions */
export async function listSolutions() {
  return backendGet("/api/public/solutions");
}

/** GET /api/public/solutions/{slug} — 없으면 null */
export async function getSolution(slug) {
  const solution = await getOrNull(`/api/public/solutions/${encodeURIComponent(slug)}`);
  return solution && { ...solution, image: solution.image ?? designImage(D.solutionImage(solution.slug), solution.name) };
}

/** GET /api/public/case-categories */
export async function listCaseCategories() {
  return backendGet("/api/public/case-categories");
}

/** GET /api/public/cases?category=&major= (최신 연도순) */
export async function listCases({ category, major } = {}) {
  return backendGet(`/api/public/cases${query({ category, major })}`);
}

/**
 * 메인 화면 구축사례 카드 (GET /api/public/home-cases?kind=). 구축사례 화면의 사업실적과 따로 관리한다.
 * @param {"featured"|"major"} kind
 */
export async function listHomeCases(kind) {
  const KIND = kind === "featured" ? "FEATURED" : "MAJOR";
  const cases = await backendGet(`/api/public/home-cases?kind=${KIND}`);
  return cases.map((c) => ({ ...c, image: c.image ?? designImage(D.homeCases[KIND][c.client?.ko]) }));
}

/** GET /api/public/notices?q=&page=&size= (고정 글 먼저, 게시일 최신순, page는 0부터) */
export async function listNotices({ q = "", page = 0, size = 10 } = {}) {
  const result = await backendGet(`/api/public/notices${query({ q: q.trim(), page, size })}`);
  // 글이 없어도 1페이지로 보여 준다 (화면의 페이지 버튼 계산용)
  return { ...result, totalPages: Math.max(1, result.totalPages) };
}

/** GET /api/public/notices/{id} — prev: 이전(오래된) 글, next: 다음(최신) 글. 없으면 null */
export async function getNotice(id) {
  // 열 때마다 조회수가 오르므로 캐시하지 않는다
  return getOrNull(`/api/public/notices/${encodeURIComponent(id)}`, backendGetFresh);
}

/** GET /api/public/popups (지금 노출할 것만). 팝업은 부가 기능이라 백엔드 오류여도 메인 화면은 그린다. */
export async function listPopups() {
  // 빌드 중 미리 그리기를 멈추는 신호(connection)는 아래 catch 가 삼키지 않도록 먼저 기다린다
  if (IS_DEMO) return [];
  await connection();
  try {
    // 노출 기간이 분 단위로 정해지므로 캐시하지 않는다
    return await backendGetFresh("/api/public/popups");
  } catch (e) {
    console.error("popups unavailable", e);
    return [];
  }
}
