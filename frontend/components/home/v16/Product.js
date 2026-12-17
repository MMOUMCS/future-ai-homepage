"use client";

// 시안 2 v16 PRODUCT: 왼쪽 묶음별 목록 · 가운데 8층 판 · 오른쪽 제품 카드. 3.2초마다 다음 층, 마우스를 올리면 멈춘다.
// 제품 이름·기능·묶음 이름은 상단 [솔루션] 메뉴와 같은 문구(menu.js), 그림·설명·특징은 [솔루션] 관리 메뉴의 제품 값.
import { useEffect, useRef, useState } from "react";
import NavLink from "@/components/common/NavLink";
import { useLang, useT } from "@/components/common/Lang";
import { useReveal } from "@/components/home/v2/useReveal";
import { Head } from "./common";
import { SOLUTION_GROUPS, SUITE_ALL } from "./menu";

const LAYERS = SOLUTION_GROUPS.flatMap((g) =>
  g.items.map((it) => ({ ...it, group: g.code })),
);
const BADGE = {
  DATA: ["Data", "data"],
  AI: ["AI", "ai"],
  SERVICE: ["Service", "svc"],
};
// 층 색: 묶음별 (윗면, 왼면, 오른면)
const COL = {
  DATA: [
    ["#5B8DEF", "#2F5FC4", "#1E46A0"],
    ["#4C7FE8", "#2955B8", "#1B3F93"],
    ["#3F72E0", "#244CAA", "#173886"],
    ["#3366D6", "#1F439C", "#133179"],
  ],
  AI: [
    ["#8C7BF0", "#5E4CC8", "#4B3BA6"],
    ["#7E6CEA", "#5442BC", "#43339A"],
    ["#7160E2", "#4A39B0", "#3B2C8E"],
  ],
  SERVICE: [["#2CC4C0", "#14918E", "#0E7472"]],
};
// 층 윗면 아이콘 (40×40 칸, 윗면 기울기에 맞춰 눕힘)
const ICON = {
  flux: "M4 10h14M4 20h18M4 30h14M24 12l8 8-8 8",
  atlas: "M8 30L20 8l12 18zM8 30h24",
  prism: "M17 7a10 10 0 110 20a10 10 0 010-20zM25 25l9 9",
  relay: "M6 20h28M6 14v12M20 14v12M34 14v12",
  scout: "M10 4h14l8 8v24H10zM24 4v8h8M15 20h12M15 26h12",
  sage: "M6 8h28v18H18l-8 7v-7H6zM12 15h16M12 20h10",
  pilot: "M4 22h8l4-10 6 18 4-8h10",
  gate: "M8 34V16a12 12 0 0124 0v18M14 34V18M26 34V18M4 34h32",
};
const pad = (n) => String(n).padStart(2, "0");

function Slab({ layer, colors }) {
  const [top, left, right] = colors;
  return (
    <svg viewBox="0 0 240 150" aria-hidden="true">
      <path d="M0 60 L120 120 L120 150 L0 90Z" fill={left} />
      <path d="M120 120 L240 60 L240 90 L120 150Z" fill={right} />
      <path d="M120 0 L240 60 L120 120 L0 60Z" fill={top} />
      <path
        d="M120 12 L216 60 L120 108 L24 60Z"
        fill="none"
        stroke="rgba(255,255,255,.35)"
        strokeWidth="1"
      />
      <g transform="translate(120 60) matrix(.95 .475 -.95 .475 0 0) translate(-20 -20)">
        <path
          d={ICON[layer.slug] ?? ICON.gate}
          fill="none"
          stroke="#fff"
          strokeWidth="2.4"
          strokeLinecap="round"
          strokeLinejoin="round"
          vectorEffect="non-scaling-stroke"
        />
      </g>
      <text
        transform="translate(16 82) rotate(26.57)"
        fontSize="11"
        fontWeight="700"
        fill="rgba(255,255,255,.92)"
        letterSpacing="1"
      >
        {layer.name}
      </text>
    </svg>
  );
}

export default function ProductV16({ section, solutions }) {
  const t = useT();
  const { lang } = useLang();
  const en = lang === "en";
  const ref = useRef(null);
  const fig = useRef(null);
  const hover = useRef(false);
  const [cur, setCur] = useState(0);
  const [built, setBuilt] = useState(false);
  const [flip, setFlip] = useState(0);
  useReveal(ref);

  const bySlug = Object.fromEntries(solutions.map((s) => [s.slug, s]));
  const show = (n) => {
    setCur((n + LAYERS.length) % LAYERS.length);
    setFlip((f) => f + 1);
  };

  // 화면에 들어오면 층을 쌓고 자동으로 넘긴다
  useEffect(() => {
    const el = fig.current;
    if (!el) return undefined;
    let timer = 0;
    const io = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting) return;
        io.disconnect();
        setBuilt(true);
        if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
        timer = setInterval(() => {
          if (!hover.current && !document.hidden) {
            setCur((c) => (c + 1) % LAYERS.length);
            setFlip((f) => f + 1);
          }
        }, 3200);
      },
      { threshold: 0.3 },
    );
    io.observe(el);
    return () => {
      io.disconnect();
      clearInterval(timer);
    };
  }, []);

  const pause = {
    onMouseEnter: () => (hover.current = true),
    onMouseLeave: () => (hover.current = false),
  };
  const pick = (i) => ({
    onClick: () => show(i),
    onMouseEnter: () => cur !== i && show(i),
    onFocus: () => cur !== i && show(i),
  });
  const gi = { DATA: 0, AI: 0, SERVICE: 0 };
  const layer = LAYERS[cur];
  const sol = bySlug[layer.slug];
  const feats = (sol?.content?.advantages ?? []).slice(0, 3);
  const [badge, badgeCls] = BADGE[layer.group];

  return (
    <section className="v16-ps" id="product" ref={ref}>
      <div className="wrap">
        <Head section={section} className="v16-ps-head" />
        <div className="v16-ps-grid">
          <div
            className="v16-ps-list rv"
            role="group"
            aria-label={en ? "Products" : "제품 목록"}
            {...pause}
          >
            {SOLUTION_GROUPS.map((g) => (
              <div className="v16-pl-g" key={g.code}>
                <span className={`v16-pl-h g-${BADGE[g.code][1]}`}>
                  {en ? g.en : g.ko}
                </span>
                {g.items.map((it) => {
                  const i = LAYERS.findIndex((l) => l.slug === it.slug);
                  return (
                    <button
                      type="button"
                      key={it.slug}
                      className={i === cur ? "on" : ""}
                      {...pick(i)}
                    >
                      <em>{pad(i + 1)}</em>
                      <b>{it.name}</b>
                      <small>{en ? it.en : it.ko}</small>
                    </button>
                  );
                })}
              </div>
            ))}
          </div>
          <div className="v16-ps-mid">
            <div
              className={built ? "v16-stk built" : "v16-stk"}
              ref={fig}
              aria-label="FUTURE AI SUITE"
              {...pause}
            >
              {LAYERS.map((l, i) => (
                <div
                  className={i === cur ? "v16-lay on" : "v16-lay"}
                  style={{ "--i": i }}
                  key={l.slug}
                >
                  <button
                    type="button"
                    className="v16-slab"
                    tabIndex={-1}
                    aria-hidden="true"
                    {...pick(i)}
                  >
                    <Slab layer={l} colors={COL[l.group][gi[l.group]++]} />
                  </button>
                </div>
              ))}
            </div>
          </div>
          <article className="v16-ps-card rv" aria-live="polite" {...pause}>
            <div className="v16-pc-img" key={`i${flip}`}>
              {sol?.image?.url && (
                // eslint-disable-next-line @next/next/no-img-element -- 제품 패키지 그림 (크기 제각각)
                <img src={sol.image.url} alt={layer.name} />
              )}
            </div>
            <div className="v16-pc-body" key={`b${flip}`}>
              <div className="v16-si-top">
                <span>
                  {pad(cur + 1)} / {pad(LAYERS.length)}
                </span>
                <span className={`v16-si-grp g-${badgeCls}`}>{badge}</span>
              </div>
              <h3>{layer.name}</h3>
              <b className="v16-pc-fn">{en ? layer.en : layer.ko}</b>
              {sol?.background && <p>{t(sol.background)}</p>}
              {feats.length > 0 && (
                <ul className="v16-pc-feat">
                  {feats.map((f, i) => (
                    <li key={i}>{t(f)}</li>
                  ))}
                </ul>
              )}
              <NavLink className="v16-si-more" href={`/solution/${layer.slug}`}>
                {en ? "View product" : "제품 자세히 보기"}{" "}
                <span aria-hidden="true">→</span>
              </NavLink>
            </div>
          </article>
        </div>
        <ol className="v16-ps-flow rv" aria-label={en ? "Flow" : "처리 흐름"}>
          <li>
            <b>DATA</b>
            <span>
              {en
                ? "Automate · Knowledge · Insight · Collaborate"
                : "업무 자동화 · 지식 허브 · 분석 · 협업"}
            </span>
          </li>
          <li>
            <b>AI</b>
            <span>
              {en
                ? "Monitoring · Decision support · Autonomous ops"
                : "실시간 감시 · 의사결정 지원 · 자율 운영"}
            </span>
          </li>
          <li>
            <b>SERVICE</b>
            <span>
              {en ? "Secure access to AI" : "안전한 AI 접근 관리"}
            </span>
          </li>
        </ol>
        <div className="v16-ps-all rv">
          <NavLink href={SUITE_ALL.href}>
            {en ? SUITE_ALL.en : SUITE_ALL.ko} <span aria-hidden="true">→</span>
          </NavLink>
        </div>
      </div>
    </section>
  );
}
