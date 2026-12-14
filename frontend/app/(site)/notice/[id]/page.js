import { Suspense } from "react";
import PageFallback from "@/components/common/PageFallback";
import { notFound } from "next/navigation";
import { NoticeDetail } from "@/components/sub/NoticeView";
import SubShell from "@/components/sub/SubShell";
import { getNotice, getPageSections } from "@/lib/api/public";
import { IS_DEMO, demoParams } from "@/lib/demo";
import { seoMetadata } from "@/lib/seo";

// 공지 id 는 빌드 때 알 수 없어(관리자가 수시로 추가) 미리 그릴 껍데기가 없다. 접속할 때 서버에서 그린다.
export const instant = false;

// 디자인 데모(정적 사이트)에서만 저장된 값으로 상세 화면을 미리 만든다. 운영에서는 접속 때 그린다.
export const generateStaticParams = IS_DEMO ? demoParams.notice : undefined;

// 원본처럼 상세도 탭 제목은 "공지사항"이다
export function generateMetadata() {
  return seoMetadata("notice");
}

async function Content({ params }) {
  const { id } = await params;
  if (!/^\d+$/.test(id)) notFound();
  const [hero, notice] = await Promise.all([
    getPageSections("notice").then((s) => s["page-hero"]),
    getNotice(id),
  ]);
  // 원본은 "게시글을 찾을 수 없습니다." 문구를 같은 틀 안에 보여 준다
  return (
    <SubShell section="공지사항" title={hero.title} lead={hero.lead} heroImage={hero.image}>
      {notice ? (
        <NoticeDetail notice={notice} />
      ) : (
        <section className="sec">
          <div className="wrap">
            <p className="empty">게시글을 찾을 수 없습니다.</p>
          </div>
        </section>
      )}
    </SubShell>
  );
}

// 주소 값(params)을 읽는 부분을 Suspense 로 감싸 화면 이동이 막히지 않게 한다 (cacheComponents 의 instant 검사).
// 공지는 관리자가 수시로 추가하므로 미리 만들지 않고 접속할 때마다 백엔드에서 읽는다.
export default function Page({ params }) {
  return (
    <Suspense fallback={<PageFallback />}>
      <Content params={params} />
    </Suspense>
  );
}
