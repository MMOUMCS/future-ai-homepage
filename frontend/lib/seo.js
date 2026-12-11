// 화면별 검색 노출 값(관리자 > 검색 노출)을 Next 메타데이터로 바꾼다.
// 빈 칸은 백엔드가 default 화면 값으로 채워 준다. 백엔드에 닿지 않으면 고정 제목만 쓴다.
import { getSeo } from "@/lib/api/public";

const FALLBACK_TITLE = "FUTURE AI | 공공 AX 전문기업";

/**
 * @param {string} pageKey default, home, company, business, solution, case, notice, contact
 * @param {{ item?: string }} [options] item: 세부 화면 이름 (예: 사업영역 이름). 제목 앞에 붙는다.
 */
export async function seoMetadata(pageKey, { item } = {}) {
  const seo = await getSeo(pageKey);
  const base = seo?.title?.ko || FALLBACK_TITLE;
  const title = item ? `${item} | ${base}` : base;
  const description = seo?.description?.ko || undefined;
  const image = seo?.ogImage;
  return {
    title,
    description,
    keywords: seo?.keywords?.ko || undefined,
    openGraph: {
      title,
      description,
      type: "website",
      locale: "ko_KR",
      images: image ? [{ url: image.url, width: image.width ?? undefined, height: image.height ?? undefined }] : undefined,
    },
  };
}
