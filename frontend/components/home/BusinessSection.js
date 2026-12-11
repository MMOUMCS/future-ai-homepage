"use client";

// 메인 사업 소개: 데스크톱에서 화면에 고정된 채 스크롤에 따라 오른쪽에서 밀려 들어오는 슬라이드
// (시안 partials/home/03-business.html, main.js 의 business 부분)
import { useCallback, useEffect, useRef, useState } from "react";
import { L, Tx, useT } from "@/components/common/Lang";
import NavLink from "@/components/common/NavLink";

// 슬라이드 안 항목 아이콘 (관리자 편집 대상 아님). 항목이 더 많으면 체크 아이콘을 쓴다.
const POINT_ICONS = [
  ["chat", "chart"],
  ["tag", "db"],
  ["net", "comp"],
];
const pad2 = (n) => String(n).padStart(2, "0");

function Pic({ image, scene }) {
  return <i className="pi" style={{ "--p": `url(${image?.url ?? ""})`, "--f": `var(--sc-${scene ?? "ai"})` }} />;
}

export default function BusinessSection({ section }) {
  const t = useT();
  const items = section.items ?? [];
  const bzRef = useRef(null);
  const [active, setActive] = useState(-1);
  const activeRef = useRef(-1);

  const update = useCallback(() => {
    const bz = bzRef.current;
    if (!bz || innerWidth <= 900 || !items.length) return;
    const r = bz.getBoundingClientRect();
    const range = bz.offsetHeight - innerHeight + 80;
    const p = Math.min(Math.max(-(r.top - 80) / range, 0), 0.999);
    let i = Math.floor(p * items.length);
    if (r.top > innerHeight) i = -1;
    if (i === activeRef.current) return;
    activeRef.current = i;
    setActive(i);
  }, [items.length]);

  useEffect(() => {
    addEventListener("scroll", update, { passive: true });
    addEventListener("resize", update);
    update();
    return () => {
      removeEventListener("scroll", update);
      removeEventListener("resize", update);
    };
  }, [update]);

  function goTo(i) {
    const bz = bzRef.current;
    const r = bz.getBoundingClientRect();
    const top = scrollY + r.top;
    const range = bz.offsetHeight - innerHeight + 80;
    scrollTo({ top: top + range * (i / items.length + 0.08), behavior: "smooth" });
  }

  return (
    <section className="sec" id="business" data-s="">
      <div className="wrap">
        <div className="sh rv in">
          <div className="lab">{t(section.eyebrow)}</div>
          <h2>
            <Tx v={section.title} />
          </h2>
          <p>
            <Tx v={section.lead} />
          </p>
        </div>

        <div className="bz" id="bz" ref={bzRef}>
          <div className="bzs">
            {items.map((item, i) => {
              const cls = ["row", i % 2 ? "rev" : "", "bzp", i === active ? "on" : "", i < active ? "past" : ""];
              const scenes = item._design?.scenes ?? [];
              return (
                <div className={cls.filter(Boolean).join(" ")} id={`b${i + 1}`} key={i}>
                  <div className="tx rv in">
                    <div className="num">
                      {pad2(i + 1)}
                      <small>{` / ${pad2(items.length)}`}</small>
                    </div>
                    <h3>
                      <Tx v={item.title} />
                    </h3>
                    <p>
                      <Tx v={item.description} />
                    </p>
                    <div className="its">
                      {(item.points ?? []).map((pt, j) => (
                        <div className="it" key={j}>
                          <svg className="i">
                            <use href={`#${POINT_ICONS[i]?.[j] ?? "chk"}`} />
                          </svg>
                          <div>
                            <b>{t(pt.title)}</b>
                            <span>{t(pt.description)}</span>
                          </div>
                        </div>
                      ))}
                    </div>
                    {item.link && (
                      <NavLink className="btn btn-d" href={item.link}>
                        <span>
                          <L ko="자세히 보기" en="Read more" />
                        </span>
                        <svg className="i">
                          <use href="#arr" />
                        </svg>
                      </NavLink>
                    )}
                  </div>
                  <div className="pic rv d1 in">
                    <div className="m">
                      <Pic image={item.image} scene={scenes[0]} />
                    </div>
                    <div className="s">
                      <Pic image={item.subImage ?? item.image} scene={scenes[1]} />
                    </div>
                  </div>
                </div>
              );
            })}
            <div className="bzn" id="bzn">
              {items.map((_, i) => (
                <button key={i} className={i === active ? "on" : ""} onClick={() => goTo(i)}>
                  {pad2(i + 1)}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
