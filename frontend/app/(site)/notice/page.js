import { NoticeList } from "@/components/sub/NoticeView";
import SubShell from "@/components/sub/SubShell";
import { NOTICE_PAGE_SIZE } from "@/components/sub/subConfig";
import { getPageSections, listNotices } from "@/lib/api/public";
import { seoMetadata } from "@/lib/seo";

export function generateMetadata() {
  return seoMetadata("notice");
}

export default async function Page() {
  const [hero, initial] = await Promise.all([
    getPageSections("notice").then((s) => s["page-hero"]),
    listNotices({ page: 0, size: NOTICE_PAGE_SIZE }),
  ]);
  return (
    <SubShell section="공지사항" title={hero.title} lead={hero.lead} heroImage={hero.image}>
      <NoticeList initial={initial} />
    </SubShell>
  );
}
