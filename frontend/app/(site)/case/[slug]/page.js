import { Suspense } from "react";
import PageFallback from "@/components/common/PageFallback";
import { notFound } from "next/navigation";
import CaseView from "@/components/sub/CaseView";
import { CASE_SLUG } from "@/components/sub/subConfig";
import SubShell from "@/components/sub/SubShell";
import { getPageSections, listCaseCategories, listCases } from "@/lib/api/public";
import { IS_DEMO } from "@/lib/demo";
import { seoMetadata } from "@/lib/seo";

// 구축사례 화면의 탭 (고정 문구). 분류 탭은 분류 코드와 연결된다.
const TABS = [
  { slug: "glance", label: "실적 한눈에", lead: "부문별 사업실적을 한눈에 살펴봅니다." },
  { slug: "major", label: "주요 프로젝트", lead: "대표 프로젝트의 발주기관과 수행 내용을 소개합니다." },
  { slug: "si", label: "SI 서비스", lead: "구축·운영·유지관리 사업실적입니다." },
  { slug: "genai", label: "생성형 AI·AI 플랫폼", lead: "생성형 AI 서비스와 AI 플랫폼 구축 실적입니다." },
  { slug: "data", label: "AI 데이터·빅데이터", lead: "AI 학습데이터와 빅데이터 플랫폼 구축 실적입니다." },
  { slug: "ax", label: "AX 컨설팅", lead: "정보화전략과 업무혁신 컨설팅 실적입니다." },
];
const categoryOf = (slug) => Object.keys(CASE_SLUG).find((code) => CASE_SLUG[code] === slug);

// 빌드 때는 백엔드가 없어 내용을 그릴 수 없으므로 미리 만들지 않는다.
// 접속하면 서버 캐시(lib/api/server.js)의 값으로 화면을 만들어 두고, 다음 이동부터는 바로 보인다.
export const instant = false;

// 디자인 데모(정적 사이트)에서만 저장된 값으로 상세 화면을 미리 만든다. 운영에서는 접속 때 그린다.
export const generateStaticParams = IS_DEMO ? async () => TABS.map((x) => ({ slug: x.slug })) : undefined;

export async function generateMetadata({ params }) {
  const { slug } = await params;
  return seoMetadata("case", { item: TABS.find((x) => x.slug === slug)?.label });
}

async function Content({ params }) {
  const { slug } = await params;
  const tab = TABS.find((x) => x.slug === slug);
  if (!tab) notFound();
  const category = categoryOf(slug);
  const [categories, cases, sections] = await Promise.all([
    listCaseCategories(),
    listCases(category ? { category } : {}),
    getPageSections("case"),
  ]);

  return (
    <SubShell
      section="구축사례"
      current={tab.label}
      title={tab.label}
      lead={tab.lead}
      heroImage={sections["page-hero"]?.image}
      tabs={TABS.map((x) => ({ href: `/case/${x.slug}`, label: x.label }))}
      activeTab={`/case/${slug}`}
    >
      <CaseView view={slug} categories={categories} cases={cases} />
    </SubShell>
  );
}

// 주소 값(params)을 읽는 부분을 Suspense 로 감싸 화면 이동이 막히지 않게 한다 (cacheComponents 의 instant 검사).
export default function Page({ params }) {
  return (
    <Suspense fallback={<PageFallback />}>
      <Content params={params} />
    </Suspense>
  );
}
