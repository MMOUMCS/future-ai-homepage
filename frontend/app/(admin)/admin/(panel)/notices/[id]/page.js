import { Suspense } from "react";
import NoticeEdit from "@/components/admin/pages/NoticeEdit";

// /admin/notices/new 은 새 글, /admin/notices/{id} 는 수정
export default function Page() {
  return (
    <Suspense fallback={<div className="loading">불러오는 중…</div>}>
      <NoticeEdit />
    </Suspense>
  );
}
