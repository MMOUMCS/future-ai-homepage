"use client";

// 상단 헤더(GNB), 스크롤 진행 막대, 한/영 전환. (시안 partials/common/header.html + main.js·router.js 의 헤더 동작)
// 메뉴 이름은 고정 문구라 코드에 둔다 (docs/api/page-sections.md).
// 서브메뉴는 머리글 아래 화면 폭 전체의 막대로 펼친다. 솔루션 메뉴는 묶음별 3열로, 제품명(굵게) 옆에 역할 설명을 보여 준다.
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
    // 솔루션 서브메뉴: 묶음별 3열, 제품명 옆에 역할 설명
    groups: [
      {
        ko: "업무·지식",
        en: "Work & Knowledge",
        items: [
          { href: "/solution/flux", name: "FLUX", ko: "AI 업무 자동화 워크플로", en: "AI Workflow Automation" },
          { href: "/solution/atlas", name: "ATLAS", ko: "사내 지식 통합 허브", en: "Enterprise Knowledge Hub" },
          { href: "/solution/prism", name: "PRISM", ko: "AI 데이터 분석·인사이트", en: "AI Data Analytics & Insight" },
          { href: "/solution/relay", name: "RELAY", ko: "지능형 협업 플랫폼", en: "Intelligent Collaboration Platform" },
        ],
      },
      {
        ko: "지능형 운영",
        en: "Intelligent Operations",
        items: [
          { href: "/solution/scout", name: "SCOUT", ko: "실시간 모니터링·알림", en: "Real-time Monitoring & Alert" },
          { href: "/solution/sage", name: "SAGE", ko: "AI 의사결정 지원", en: "AI Decision Support" },
          { href: "/solution/pilot", name: "PILOT", ko: "자율 운영 어시스턴트", en: "Autonomous Operation Assistant" },
        ],
      },
      {
        ko: "보안·접근",
        en: "Security & Access",
        items: [
          { href: "/solution/gate", name: "GATE", ko: "보안 AI 접근 제어", en: "Secure AI Access Control" },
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
                              <b>{s.name}</b>
                              <span>
                                <L ko={s.ko} en={s.en} />
                              </span>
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
