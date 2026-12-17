"use client";

// 상단 헤더(GNB), 스크롤 진행 막대, 한/영 전환. (시안 partials/common/header.html + main.js·router.js 의 헤더 동작)
// 메뉴 이름은 고정 문구라 코드에 둔다 (docs/api/page-sections.md).
// 솔루션 메뉴는 묶음별 3열 패널로, 기능 설명(굵게)을 위에, 제품명을 아래에 보여 준다. 기능 설명은 제품 "기능" 기본값(V5 시드)과 같은 문구.
import { useEffect, useRef, useState } from "react";
import { L, useLang } from "./Lang";
import { useRoute } from "./Route";
import NavLink from "./NavLink";
import { asset } from "@/lib/demo";

const MENU = [
  {
    href: "/business/genai",
    ko: "사업영역",
    en: "Business",
    sub: [
      { href: "/business/genai", ko: "생성형 AI", en: "Generative AI" },
      { href: "/business/data", ko: "데이터 플랫폼·빅데이터", en: "Data Platform & Big Data" },
      { href: "/business/aidata", ko: "AI 데이터 구축·분석", en: "AI Data" },
      { href: "/business/predict", ko: "예측·분석 AI", en: "Predictive AI" },
      { href: "/business/ax", ko: "AX 컨설팅·업무혁신", en: "AX Consulting" },
    ],
  },
  {
    href: "/solution/arch",
    ko: "솔루션",
    en: "Solutions",
    // 솔루션 드롭다운: 묶음별 3열 패널, 굵은 기능 설명 아래에 제품명 (메인 시안 v2의 메뉴)
    groups: [
      {
        ko: "데이터 기반",
        en: "Data Foundation",
        items: [
          { href: "/solution/flux", name: "FLUX", ko: "데이터 수집·작업 관리", en: "Data Collection & Job Management" },
          { href: "/solution/atlas", name: "ATLAS", ko: "메타데이터·카탈로그 관리", en: "Metadata & Catalog Management" },
          { href: "/solution/prism", name: "PRISM", ko: "데이터 품질 진단", en: "Data Quality Diagnostics" },
          { href: "/solution/relay", name: "RELAY", ko: "데이터 파이프라인 관리", en: "Data Pipeline Management" },
        ],
      },
      {
        ko: "AI 활용",
        en: "AI Application",
        items: [
          { href: "/solution/scout", name: "SCOUT", ko: "문서 기반 검색 증강 생성(RAG)", en: "Document-based RAG" },
          { href: "/solution/sage", name: "SAGE", ko: "업무 특화 LLM 모델", en: "Domain-Specific LLM" },
          { href: "/solution/pilot", name: "PILOT", ko: "LLM 배포·운영 관리(LLMOps)", en: "LLM Deployment & Operations (LLMOps)" },
        ],
      },
      {
        ko: "서비스 연계",
        en: "Service Link",
        items: [
          { href: "/solution/gate", name: "GATE", ko: "API 게이트웨이", en: "API Gateway" },
          { href: "/solution/arch", name: "FUTURE AI SUITE", ko: "통합 아키텍처", en: "Integrated Architecture" },
        ],
      },
    ],
    foot: { href: "/solution/suite", ko: "Future AI Suite 전체 보기", en: "View all of Future AI Suite" },
  },
  {
    href: "/case/glance",
    ko: "구축사례",
    en: "References",
    sub: [
      { href: "/case/glance", ko: "실적 한눈에", en: "Track Record" },
      { href: "/case/major", ko: "주요 프로젝트", en: "Key Projects" },
      { href: "/case/si", ko: "SI 서비스", en: "SI SERVICE" },
      { href: "/case/genai", ko: "생성형 AI·AI 플랫폼", en: "AI & Platform Projects" },
      { href: "/case/data", ko: "AI 데이터·빅데이터", en: "Data Projects" },
      { href: "/case/ax", ko: "AX 컨설팅", en: "AX Consulting Projects" },
    ],
  },
  {
    href: "/company",
    ko: "회사소개",
    en: "Company",
    sub: [
      { href: "/company", ko: "회사 개요", en: "Company Overview" },
      { href: "/company#vision", ko: "비전 및 핵심가치", en: "Vision & Values" },
      { href: "/company#history", ko: "연혁 및 조직", en: "History & Organization" },
      { href: "/company#core-business", ko: "핵심사업", en: "Core Business" },
    ],
  },
  {
    href: "/#contact",
    ko: "문의하기",
    en: "Contact",
    sub: [
      { href: "/#contact", ko: "도입 및 사업 상담", en: "Business Inquiry" },
      { href: "/#contact", ko: "기술 문의", en: "Technical Support" },
      { href: "/notice", ko: "공지사항", en: "Notice" },
    ],
  },
];

/** 현재 화면에 해당하는 1단 메뉴 번호 (원본 router.js 와 같은 규칙) */
function currentMenu(pathname, page, hash) {
  if (page === "company") return 3;
  if (page === "home") return hash === "contact" ? 4 : -1;
  if (pathname.startsWith("/business")) return 0;
  if (pathname.startsWith("/solution")) return 1;
  if (pathname.startsWith("/case")) return 2;
  return 4;
}

export default function Header() {
  const { lang, setLang } = useLang();
  const { pathname, hash, page } = useRoute();
  const routeKey = `${pathname}#${hash}`;
  // 모바일 메뉴는 연 화면에서만 열린 상태로 본다 (이동하면 닫힘)
  const [openAt, setOpenAt] = useState(null);
  const open = openAt === routeKey;
  const [nearTop, setNearTop] = useState(true);
  const [hold, setHold] = useState(false);
  const progRef = useRef(null);

  useEffect(() => {
    function onScroll() {
      const y = window.scrollY;
      const h = document.documentElement.scrollHeight - innerHeight;
      setNearTop(y < 60);
      if (progRef.current) progRef.current.style.width = (y / h) * 100 + "%";
    }
    addEventListener("scroll", onScroll, { passive: true });
    onScroll();
    return () => removeEventListener("scroll", onScroll);
  }, []);

  const cur = currentMenu(pathname, page, hash);

  function onNavClick(e) {
    if (e.target.closest("a")) {
      // 메뉴를 누른 뒤에는 드롭다운을 닫고, 마우스가 메뉴를 벗어나면 다시 허용
      setHold(true);
      if (document.activeElement) document.activeElement.blur();
      setOpenAt(null);
    }
  }

  return (
    <>
      <div className="prog" id="prog" ref={progRef} style={{ width: "0%" }} />
      <header className={nearTop && !open ? "top" : ""} id="hd">
        <div className="wrap nav">
          <NavLink className="logo" href="/">
            {/* eslint-disable-next-line @next/next/no-img-element -- 시안과 같은 크기·동작 유지 */}
            <img className="logo-d" src={asset("/assets/images/common/logo.png")} alt="FUTURE AI — Beyond Data" />
            {/* eslint-disable-next-line @next/next/no-img-element -- 어두운 머리글(맨 위)용 흰 글자 로고 */}
            <img className="logo-w" src={asset("/assets/images/common/logo-white.png")} alt="" aria-hidden="true" />
          </NavLink>

          <nav id="gnb" aria-label="Main" className={[open && "open", hold && "hold"].filter(Boolean).join(" ")} onClick={onNavClick}>
            <ul>
              {MENU.map((m, i) => (
                <li key={m.ko} onMouseLeave={() => setHold(false)}>
                  <NavLink href={m.href} className={i === cur ? "cur" : ""}>
                    <L ko={m.ko} en={m.en} />
                  </NavLink>
                  {m.groups ? (
                    <div className="sub sub-sol">
                      {m.groups.map((g) => (
                        <div className="sub-grp" key={g.ko}>
                          <span className="sub-gt">
                            <L ko={g.ko} en={g.en} />
                          </span>
                          {g.items.map((s) => (
                            <NavLink key={s.href} href={s.href}>
                              <b>
                                <L ko={s.ko} en={s.en} />
                              </b>
                              <span>{s.name}</span>
                            </NavLink>
                          ))}
                        </div>
                      ))}
                      <NavLink className="sub-all" href={m.foot.href}>
                        <L ko={m.foot.ko} en={m.foot.en} />
                        <span aria-hidden="true">→</span>
                      </NavLink>
                    </div>
                  ) : (
                    <ul className="sub">
                      {m.sub.map((s) => (
                        <li key={s.ko}>
                          <NavLink href={s.href}>
                            <L ko={s.ko} en={s.en} />
                          </NavLink>
                        </li>
                      ))}
                    </ul>
                  )}
                </li>
              ))}
            </ul>
          </nav>

          <div className="nav-r">
            <div className="lang" role="group" aria-label="Language">
              <button className={lang === "ko" ? "on" : ""} data-l="ko" onClick={() => setLang("ko")}>
                KO
              </button>
              <button className={lang === "en" ? "on" : ""} data-l="en" onClick={() => setLang("en")}>
                EN
              </button>
            </div>
            <NavLink className="btn btn-p" href="/#contact">
              <L ko="도입 상담" en="Contact Us" />
            </NavLink>
            <button
              className="burger"
              aria-label="Menu"
              aria-expanded={open}
              onClick={() => setOpenAt(open ? null : routeKey)}
            >
              <span />
              <span />
              <span />
            </button>
          </div>
        </div>
      </header>
    </>
  );
}
