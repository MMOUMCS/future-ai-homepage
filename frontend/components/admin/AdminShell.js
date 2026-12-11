"use client";

// 관리자 화면 틀: 로그인 확인, 왼쪽 메뉴, 로그아웃. 서버도 /api/admin/** 에서 로그인을 다시 확인한다.
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { ToastProvider } from "@/components/admin/ui";
import { adminApi, clearCsrfToken } from "@/lib/admin/api";

export const NAV = [
  ["", [["/admin", "대시보드"], ["/admin/inquiries", "문의 관리"]]],
  [
    "화면",
    [
      ["/admin/pages", "화면 문구"],
      ["/admin/home-cases", "메인 구축사례 카드"],
    ],
  ],
  [
    "회사소개",
    [
      ["/admin/history", "연혁"],
      ["/admin/partners", "협력 기관"],
    ],
  ],
  [
    "콘텐츠",
    [
      ["/admin/business-areas", "사업영역"],
      ["/admin/solutions", "솔루션"],
      ["/admin/cases", "구축사례"],
      ["/admin/notices", "공지사항"],
      ["/admin/popups", "팝업"],
    ],
  ],
  [
    "설정",
    [
      ["/admin/seo", "검색 노출 (SEO)"],
      ["/admin/settings", "사이트 설정 · 계정"],
    ],
  ],
];

export default function AdminShell({ children }) {
  const pathname = usePathname();
  const [me, setMe] = useState(null);
  const [newCount, setNewCount] = useState(0);
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    adminApi("/api/admin/auth/me").then(setMe).catch(() => {});
  }, []);

  useEffect(() => {
    if (!me) return;
    adminApi("/api/admin/inquiries/summary")
      .then((s) => setNewCount(s.newCount))
      .catch(() => {});
  }, [me, pathname]);

  async function logout() {
    try {
      await adminApi("/api/admin/auth/logout", { method: "POST", redirectOn401: false });
    } catch {
      // 이미 세션이 끝났어도 로그인 화면으로 보낸다
    }
    clearCsrfToken();
    // 세션이 끝났으므로 화면 상태를 모두 버리고 새로 연다
    // eslint-disable-next-line @next/next/no-location-assign-relative-destination
    window.location.assign("/admin/login");
  }

  if (!me) return <div className="loading">불러오는 중…</div>;

  const isActive = (href) => (href === "/admin" ? pathname === "/admin" : pathname.startsWith(href));

  return (
    <ToastProvider>
      <div className={`shell${menuOpen ? " side-open" : ""}`}>
        <aside className="side">
          <Link className="side-brand" href="/admin">
            {/* eslint-disable-next-line @next/next/no-img-element -- 업로드 이미지·로고를 원본 그대로 보여 준다 */}
            <img className="brand-logo" src="/assets/images/admin/logo-white.png" alt="FUTURE AI" height="34" /> <small>Admin</small>
          </Link>
          <nav className="side-nav">
            {NAV.map(([group, items]) => (
              <div key={group || "top"} style={{ display: "contents" }}>
                {group && <h3>{group}</h3>}
                {items.map(([href, label]) => (
                  <Link key={href} href={href} className={isActive(href) ? "active" : ""} onClick={() => setMenuOpen(false)}>
                    {label}
                    {href === "/admin/inquiries" && newCount > 0 && <span className="count">{newCount}</span>}
                  </Link>
                ))}
              </div>
            ))}
          </nav>
          <div className="side-foot">
            <span className="caption">{me.username}</span>
            <a className="caption" href="/" target="_blank" rel="noopener noreferrer">
              사이트 보기 ↗
            </a>
            <button className="btn-utility" type="button" onClick={logout}>
              로그아웃
            </button>
          </div>
        </aside>
        <main className="content">
          <button className="side-toggle" type="button" aria-label="메뉴" onClick={() => setMenuOpen((v) => !v)}>
            ☰
          </button>
          {children}
        </main>
      </div>
    </ToastProvider>
  );
}
