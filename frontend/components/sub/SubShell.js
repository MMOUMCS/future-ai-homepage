"use client";

// 서브 화면(사업영역·솔루션·구축사례·공지사항) 틀. (원본 js/sub/sub-pages.js 의 route())
// 시안처럼 섀도 DOM 안에 그려서 메인·회사소개 스타일과 서로 섞이지 않게 한다.
// 섀도 DOM은 브라우저에서만 만들 수 있어 본문은 화면이 열린 뒤에 그려진다.
import { Fragment, useEffect, useLayoutEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { useT } from "@/components/common/Lang";
import NavLink from "@/components/common/NavLink";
import { useRoute } from "@/components/common/Route";
import SUB_CSS from "./subCss";
import { asset } from "@/lib/demo";

/** 상위 메뉴별 작은 영문 라벨과 기본 사진 (관리자 [화면별 상단 제목·배경]에서 사진을 올리면 그 사진이 우선) */
const HERO = {
  사업영역: ["Business", "sub-business"],
  솔루션: ["Solution", "sub-solution"],
  구축사례: ["Reference", "sub-case"],
  공지사항: ["Notice", "sub-notice"],
};

/** 원본처럼 경로 조각 사이에 공백을 넣되, 글자끼리는 한 덩어리로 이어 붙인다 */
function joinCrumb(parts) {
  const out = [];
  parts.forEach((part, i) => {
    const sep = i ? " " : "";
    const last = out[out.length - 1];
    if (typeof part === "string") {
      if (typeof last === "string") out[out.length - 1] = last + sep + part;
      else out.push(sep + part);
    } else {
      if (sep) {
        if (typeof last === "string") out[out.length - 1] = last + sep;
        else out.push(sep);
      }
      out.push(part);
    }
  });
  return out.map((node, i) => <Fragment key={i}>{node}</Fragment>);
}

/**
 * 문구는 문자열 또는 { ko, en } 이다.
 * @param {object} props
 * @param {string} props.section 상위 메뉴 이름 (예: "사업영역")
 * @param {string|object} [props.current] 현재 탭 이름. 경로 끝에 붙는다
 * @param {string|object} props.title
 * @param {string|object} props.lead
 * @param {{url: string} | null} [props.heroImage]
 * @param {{href: string, label: string|object}[]} [props.tabs]
 * @param {string} [props.activeTab] 켜 둘 탭의 href
 * @param {{href: string, label: string}[]} [props.chips] 제목 아래 둥근 바로가기 (예: 관련 솔루션)
 */
export default function SubShell({ section, current, title, lead, heroImage, tabs = [], activeTab, chips = [], children }) {
  const t = useT();
  const hostRef = useRef(null);
  const [root, setRoot] = useState(null);
  const viewRef = useRef(null);
  const snavRef = useRef(null);
  // 같은 틀에서 탭만 바뀌어도 효과를 다시 건다
  const { pathname } = useRoute();

  // 섀도 루트는 한 번만 만든다 (같은 요소에 두 번 만들 수 없다)
  useLayoutEffect(() => {
    const host = hostRef.current;
    setRoot(host.shadowRoot ?? host.attachShadow({ mode: "open" }));
  }, []);

  // 화면이 보일 때마다: 본문 페이드 효과 다시 시작, 켜진 탭을 가운데로, 등장 효과(.rv) 관찰
  useLayoutEffect(() => {
    const view = viewRef.current;
    if (!root || !view) return undefined;
    view.classList.remove("fade");
    void view.offsetWidth;
    view.classList.add("fade");
    // 켜진 탭을 탭 줄 가운데로 (scrollIntoView 는 화면 전체도 내리므로 탭 줄만 가로로 움직인다)
    const bar = snavRef.current?.querySelector(".wrap");
    const on = bar?.querySelector(".on");
    if (bar && on) {
      const gap = on.getBoundingClientRect().left - bar.getBoundingClientRect().left;
      bar.scrollLeft += gap - (bar.clientWidth - on.offsetWidth) / 2;
    }
    return undefined;
  }, [root, pathname]);

  useEffect(() => {
    const view = viewRef.current;
    if (!root || !view) return undefined;
    const items = view.querySelectorAll(".rv:not(.on)");
    if (!("IntersectionObserver" in window)) {
      items.forEach((e) => e.classList.add("on"));
      return undefined;
    }
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          if (e.isIntersecting) {
            e.target.classList.add("on");
            io.unobserve(e.target);
          }
        });
      },
      { rootMargin: "0px 0px -6% 0px", threshold: 0.04 },
    );
    items.forEach((e) => io.observe(e));
    return () => io.disconnect();
  }, [root, pathname]);

  const crumb = [
    <NavLink href="/" key="home">
      홈
    </NavLink>,
    <span key="s1">/</span>,
    t(section),
  ];
  if (current) crumb.push(<span key="s2">/</span>, t(current));
  const [kicker, photo] = HERO[typeof section === "string" ? section : section?.ko] ?? [];
  const heroUrl = heroImage?.url ?? (photo ? asset(`/assets/images/home/v16/${photo}.jpg`) : null);

  return (
    <div className="pg">
      <div className="subhost" ref={hostRef}>
        {root &&
          createPortal(
            <>
              <style>{SUB_CSS}</style>
              <div className="sb">
                <section className="ph">
                  <div className="wrap">
                    <div className="crumb">{joinCrumb(crumb)}</div>
                    <div className="ph-txt">
                      {kicker && <span className="ph-k">{kicker}</span>}
                      <h1>{t(title)}</h1>
                      {lead && <p>{t(lead)}</p>}
                      {chips.length > 0 && (
                        <div className="ph-chips">
                          {chips.map((c) => (
                            <NavLink key={c.href} href={c.href}>
                              {c.label}
                            </NavLink>
                          ))}
                        </div>
                      )}
                      <NavLink className="ph-cta" href="/#contact">
                        {t({ ko: "문의하기", en: "Contact Us" })}
                        <svg viewBox="0 0 8 14" aria-hidden="true">
                          <path d="M1 1l6 6-6 6" />
                        </svg>
                      </NavLink>
                    </div>
                  </div>
                  {heroUrl && (
                    <div
                      className="ph-img"
                      style={{
                        "--future-hero-image": `url(${JSON.stringify(heroUrl)})`,
                      }}
                    />
                  )}
                </section>
                <div className="snav" hidden={!tabs.length} ref={snavRef}>
                  <div className="wrap">
                    {tabs.map((tab) => (
                      <NavLink
                        key={tab.href}
                        href={tab.href}
                        className={tab.href === activeTab ? "on" : undefined}
                      >
                        {t(tab.label)}
                      </NavLink>
                    ))}
                  </div>
                </div>
                <main className="view" ref={viewRef}>
                  {children}
                </main>
              </div>
            </>,
            root,
          )}
      </div>
    </div>
  );
}
