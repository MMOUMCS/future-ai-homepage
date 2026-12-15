"use client";

// 화면 이동 처리 (원본 js/common/router.js 이전).
// - 사이트 안 링크(<a href="/...">)는 새로고침 없이 이동한다. 섀도 DOM(서브 화면) 안의 링크도 포함.
// - 메인의 섹션 링크(/#contact 등)는 원본과 같은 간격(헤더 높이)을 두고 부드럽게 스크롤한다.
// - 화면 종류(home/company/sub)를 body[data-pg] 에 적는다 (CSS에서 사용).
import { createContext, useCallback, useContext, useEffect, useRef, useSyncExternalStore } from "react";
import { usePathname, useRouter } from "next/navigation";
import { stripBasePath } from "@/lib/demo";

const HASH_EVENT = "future:hashchange";
const COMPANY_SECTIONS = ["vision", "history", "core-business"];

const RouteContext = createContext({ pathname: "/", hash: "", page: "home" });

export function useRoute() {
  return useContext(RouteContext);
}

export function pageOf(pathname) {
  if (pathname === "/") return "home";
  if (pathname === "/company" || pathname.startsWith("/company/")) return "company";
  return "sub";
}

function decodeHash(raw) {
  const h = raw.replace(/^#/, "");
  try {
    return decodeURIComponent(h);
  } catch {
    return h;
  }
}

function subscribeHash(onChange) {
  addEventListener(HASH_EVENT, onChange);
  addEventListener("popstate", onChange);
  addEventListener("hashchange", onChange);
  return () => {
    removeEventListener(HASH_EVENT, onChange);
    removeEventListener("popstate", onChange);
    removeEventListener("hashchange", onChange);
  };
}

function offsetTo(el, offset, smooth) {
  const y = el.getBoundingClientRect().top + scrollY - offset;
  scrollTo({ top: Math.max(0, y), behavior: smooth ? "smooth" : "auto" });
}

/** 원본 router.js 의 go() 와 같은 스크롤 규칙 */
function applyRoute(pathname, hash, changed) {
  const page = pageOf(pathname);
  document.body.dataset.pg = page;
  if (page === "sub") {
    scrollTo({ top: 0, behavior: "auto" });
  } else if (page === "company") {
    const el = COMPANY_SECTIONS.includes(hash) ? document.getElementById(hash) : null;
    if (el) offsetTo(el, 136, !changed);
    else scrollTo({ top: 0, behavior: changed ? "auto" : "smooth" });
  } else {
    const el = hash && hash !== "home" ? document.getElementById(hash) : null;
    const home = document.getElementById("pg-home");
    if (el && home && home.contains(el)) offsetTo(el, hash === "top" || hash === "try" ? 200 : 70, !changed);
    else if (changed || !hash || hash === "home") scrollTo({ top: 0, behavior: "auto" });
  }
  dispatchEvent(new Event("resize"));
}

export function RouteProvider({ children }) {
  const pathname = usePathname();
  const router = useRouter();
  const hash = useSyncExternalStore(
    subscribeHash,
    () => decodeHash(location.hash),
    () => "",
  );
  const lastPage = useRef(null);
  const lastPath = useRef(null);

  // 화면(경로)이 바뀌면 스크롤 위치를 맞춘다. 첫 진입도 포함.
  useEffect(() => {
    const page = pageOf(pathname);
    applyRoute(pathname, decodeHash(location.hash), lastPage.current !== page);
    lastPage.current = page;
    lastPath.current = pathname;
  }, [pathname]);

  const navigate = useCallback(
    (href) => {
      const url = new URL(href, location.href);
      // 하위 경로 배포(디자인 데모)에서는 주소의 배포 경로를 떼고 비교한다. router.push 는 그 경로를 다시 붙인다.
      const path = stripBasePath(url.pathname);
      if (path === stripBasePath(location.pathname) && url.search === location.search) {
        history.pushState(null, "", location.pathname + url.search + url.hash);
        dispatchEvent(new Event(HASH_EVENT));
        applyRoute(path, decodeHash(url.hash), false);
      } else {
        router.push(path + url.search + url.hash, { scroll: false });
      }
    },
    [router],
  );

  useEffect(() => {
    if ("scrollRestoration" in history) history.scrollRestoration = "manual";

    function onClick(e) {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      const a = e.composedPath().find((node) => node instanceof HTMLAnchorElement);
      if (!a || !a.hasAttribute("href") || a.hasAttribute("download")) return;
      if (a.target && a.target !== "_self") return;
      const url = new URL(a.href, location.href);
      if (url.origin !== location.origin) return;
      e.preventDefault();
      navigate(url.href);
    }

    // 뒤로·앞으로 가기에서 경로는 그대로이고 #만 바뀐 경우
    function onPopState() {
      requestAnimationFrame(() => {
        if (stripBasePath(location.pathname) === lastPath.current) applyRoute(lastPath.current, decodeHash(location.hash), false);
      });
    }

    document.addEventListener("click", onClick);
    addEventListener("popstate", onPopState);
    return () => {
      document.removeEventListener("click", onClick);
      removeEventListener("popstate", onPopState);
    };
  }, [navigate]);

  const value = { pathname, hash, page: pageOf(pathname), navigate };
  return <RouteContext.Provider value={value}>{children}</RouteContext.Provider>;
}
