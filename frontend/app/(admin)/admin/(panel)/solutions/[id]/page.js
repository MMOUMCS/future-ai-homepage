import { Suspense } from "react";
import SolutionEdit from "@/components/admin/pages/SolutionEdit";

// /admin/solutions/new 은 추가, /admin/solutions/{id} 는 수정
export default function Page() {
  return (
    <Suspense fallback={<div className="loading">불러오는 중…</div>}>
      <SolutionEdit />
    </Suspense>
  );
}
