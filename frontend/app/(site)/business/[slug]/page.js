import { Suspense } from "react";
import PageFallback from "@/components/common/PageFallback";
import { notFound } from "next/navigation";
import BusinessView from "@/components/sub/BusinessView";
import SubShell from "@/components/sub/SubShell";
import { getBusinessArea, getPageSections, listBusinessAreas } from "@/lib/api/public";
import { seoMetadata } from "@/lib/seo";

// 영역 목록은 관리자에서 바뀌므로 미리 만들지 않고 접속 때 그린다
export const instant = false;

export async function generateMetadata({ params }) {
  const area = await getBusinessArea((await params).slug);
  return seoMetadata("business", { item: area?.name.ko });
}

async function Content({ params }) {
  const { slug } = await params;
  const [area, areas, sections] = await Promise.all([
    getBusinessArea(slug),
    listBusinessAreas(),
    getPageSections("business"),
  ]);
  if (!area) notFound();
  // 맨 위 사진: 이 영역 사진 → [화면 문구] › 사업영역 상단 공통 사진 → 시안 기본 사진

  return (
    <SubShell
      section="사업영역"
      current={area.name}
      title={area.name}
      lead={area.lead}
      heroImage={area.heroImage ?? sections["page-hero"]?.image}
      tabs={areas.map((a) => ({ href: `/business/${a.slug}`, label: a.name }))}
      activeTab={`/business/${slug}`}
      chips={area.solutions.map((s) => ({ href: `/solution/${s.slug}`, label: s.name }))}
    >
      <BusinessView area={area} />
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
