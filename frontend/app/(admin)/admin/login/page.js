import { Suspense } from "react";
import LoginForm from "@/components/admin/pages/LoginForm";

export default function Page() {
  return (
    <Suspense fallback={null}>
      <LoginForm />
    </Suspense>
  );
}
