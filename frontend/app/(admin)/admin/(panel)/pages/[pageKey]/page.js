import { Suspense } from "react";
import { notFound } from "next/navigation";
import Sections from "@/components/admin/pages/Sections";
import { SECTION_PAGES } from "@/components/admin/pages/sectionPages";

async function Content({ params }) {
  const { pageKey } = await params;
  if (!SECTION_PAGES.some(([key]) => key === pageKey)) notFound();
  return <Sections pageKey={pageKey} />;
}

export default function Page({ params }) {
  return (
    <Suspense fallback={<div className="loading">불러오는 중…</div>}>
      <Content params={params} />
    </Suspense>
  );
}
