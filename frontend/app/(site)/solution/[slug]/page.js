import { Suspense } from "react";
import PageFallback from "@/components/common/PageFallback";
import { notFound } from "next/navigation";
import { SolutionArchView, SolutionProductView, SolutionSuiteView } from "@/components/sub/SolutionView";
import SubShell from "@/components/sub/SubShell";
import { getPageSections, getSolution, listSolutions } from "@/lib/api/public";
import { IS_DEMO, demoParams } from "@/lib/demo";
import { seoMetadata } from "@/lib/seo";

// 솔루션 화면의 탭 (고정 문구). 제품 상세(/solution/{제품})는 세 번째 탭을 켠다.
const TABS = [
  { href: "/solution/arch", label: "통합 아키텍처", lead: "데이터 수집부터 문서 검색, 업무 특화 LLM 운영, API 연계까지 8개 제품의 연계 구조입니다." },
  { href: "/solution/suite", label: "FUTURE AI SUITE", lead: "데이터·AI·서비스 연계를 한 제품군으로 묶은 통합 브랜드입니다." },
  { href: "/solution/products", label: "FLUX ~ GATE", lead: "제품별 배경, 주요 기능, 구성도와 업무 흐름을 확인합니다." },
];
const tabOf = (slug) => TABS.find((tab) => tab.href === `/solution/${slug}`) ?? TABS[2];

// 제품 목록은 관리자에서 바뀌므로 미리 만들지 않고 접속 때 그린다
export const instant = false;

// 디자인 데모(정적 사이트)에서만 저장된 값으로 상세 화면을 미리 만든다. 운영에서는 접속 때 그린다.
export const generateStaticParams = IS_DEMO ? demoParams.solution : undefined;

export async function generateMetadata({ params }) {
  const { slug } = await params;
  const tab = TABS.find((x) => x.href === `/solution/${slug}`);
  const solution = tab ? null : await getSolution(slug);
  return seoMetadata("solution", { item: tab?.label ?? solution?.name });
}

async function Content({ params }) {
  const { slug } = await params;
  const [solutions, sections] = await Promise.all([listSolutions(), getPageSections("solution")]);

  let body;
  if (slug === "arch" || slug === "suite") {
    // 라인업·아키텍처 그림에 제품 사진이 필요해 제품별 상세를 함께 받는다
    const details = (await Promise.all(solutions.map((s) => getSolution(s.slug)))).filter(Boolean);
    body = slug === "arch" ? <SolutionArchView solutions={details} /> : <SolutionSuiteView solutions={details} />;
  } else {
    // /solution/products 는 첫 제품(FLUX)을 보여 준다
    const solution = await getSolution(slug === "products" ? solutions[0]?.slug : slug);
    if (!solution) notFound();
    body = <SolutionProductView solution={solution} solutions={solutions} />;
  }

  const tab = tabOf(slug);
  return (
    <SubShell
      section="솔루션"
      current={tab.label}
      title={tab.label}
      lead={tab.lead}
      heroImage={sections["page-hero"]?.image}
      tabs={TABS}
      activeTab={tab.href}
    >
      {body}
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
