// 관리자 화면의 최상위 레이아웃. 사용자 사이트(app/(site)/layout.js)와 스타일·틀을 따로 쓴다.
import "@/styles/admin/admin.css";

export const metadata = {
  title: "FUTURE AI 관리자",
  robots: { index: false, follow: false },
};

export const viewport = {
  width: "device-width",
  initialScale: 1,
};

export default function AdminRootLayout({ children }) {
  return (
    <html lang="ko">
      <body className="admin">{children}</body>
    </html>
  );
}
