import { Suspense } from "react";
import BusinessAreaEdit from "@/components/admin/pages/BusinessAreaEdit";

// /admin/business-areas/new 은 추가, /admin/business-areas/{id} 는 수정
export default function Page() {
  return (
    <Suspense fallback={<div className="loading">불러오는 중…</div>}>
      <BusinessAreaEdit />
    </Suspense>
  );
}
