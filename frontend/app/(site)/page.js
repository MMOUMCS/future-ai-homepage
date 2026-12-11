import ContactSection from "@/components/home/ContactSection";
import NoticePopup from "@/components/home/NoticePopup";
import SideDots from "@/components/home/SideDots";
import HeroV16 from "@/components/home/v16/Hero";
import ProductV16 from "@/components/home/v16/Product";
import {
  BusinessV16,
  CertV16,
  FiguresV16,
  NewsV16,
  ReferenceV16,
  TrustV16,
} from "@/components/home/v16/Sections";
import TryV16 from "@/components/home/v16/Try";
import {
  getPageSections,
  getSite,
  getSolution,
  listBusinessAreas,
  listHomeCases,
  listNotices,
  listPartners,
  listPopups,
  listSolutions,
} from "@/lib/api/public";
import { seoMetadata } from "@/lib/seo";

export function generateMetadata() {
  return seoMetadata("home");
}

/** 공지사항은 부가 정보라 불러오지 못해도 메인 화면은 그린다 */
async function recentNotices() {
  try {
    return (await listNotices({ size: 6 })).items;
  } catch {
    return [];
  }
}

// 메인 화면 (시안 2 v16: 실사 사진 + 한글 제목 + 절제된 모션). 섹션 행이 없거나 숨김이면 공개 API 응답에서 빠지므로 그 섹션은 그리지 않는다
// (docs/api/page-sections.md). 사업영역 카드·솔루션 목록의 이름은 상단 메뉴와 같은 문구를 쓴다 (components/home/v16/menu.js).
export default async function HomePage() {
  const [
    sections,
    site,
    partners,
    major,
    areas,
    solutionList,
    notices,
    popups,
  ] = await Promise.all([
    getPageSections("home"),
    getSite(),
    listPartners(),
    listHomeCases("major"),
    listBusinessAreas(),
    listSolutions(),
    recentNotices(),
    listPopups(),
  ]);
  // 제품 카드의 그림·설명·특징은 제품 상세 값을 쓴다
  const solutions = (
    await Promise.all(solutionList.map((s) => getSolution(s.slug)))
  ).filter(Boolean);

  return (
    <>
      <div id="pg-home" className="pg v16">
        {sections.hero && <HeroV16 hero={sections.hero} />}
        {sections.overview && (
          <TrustV16
            section={sections.overview}
            partnersSection={sections.partners}
            partners={partners}
          />
        )}
        {sections.areas && (
          <BusinessV16 section={sections.areas} areas={areas} />
        )}
        {sections.suite && (
          <ProductV16 section={sections.suite} solutions={solutions} />
        )}
        {sections.try && <TryV16 section={sections.try} />}
        {sections.figures && <FiguresV16 section={sections.figures} />}
        {sections.cert && <CertV16 section={sections.cert} />}
        {sections.cases && (
          <ReferenceV16 section={sections.cases} cases={major} />
        )}
        {sections.news && <NewsV16 section={sections.news} notices={notices} />}
        <ContactSection site={site} />
      </div>
      <SideDots />
      <NoticePopup popups={popups} />
    </>
  );
}
