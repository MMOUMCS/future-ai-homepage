import { Suspense } from "react";
import AdminShell from "@/components/admin/AdminShell";

// 로그인 후 화면들의 공통 틀. 화면 주소(usePathname)를 읽으므로 Suspense 로 감싼다.
export default function PanelLayout({ children }) {
  return (
    <Suspense fallback={<div className="loading">불러오는 중…</div>}>
      <AdminShell>{children}</AdminShell>
    </Suspense>
  );
}
