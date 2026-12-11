"use client";

// 메인 회사 통계: 화면에 들어오면 숫자가 0부터 올라간다 (시안 partials/home/05-overview.html, main.js counters)
import { useEffect, useRef } from "react";
import { Tx, useT } from "@/components/common/Lang";

const ICONS = ["clock", "repeat", "bldg", "box"];
const DELAY = ["", " d1", " d2", " d3"];
const DURATION_MS = 2200;

/** 원본 run(): 숫자를 0에서 목표값까지 easeOutQuart 로 올린다. 다시 들어오면 처음부터. */
function countUp(el, delay) {
  const target = Number(el.dataset.n) || 0;
  const id = (el._run = (el._run || 0) + 1);
  el.textContent = "0";
  setTimeout(() => {
    let t0 = null;
    const frame = (now) => {
      if (id !== el._run) return;
      t0 = t0 ?? now;
      const p = Math.min((now - t0) / DURATION_MS, 1);
      el.textContent = String(Math.round(target * (1 - Math.pow(1 - p, 4))));
      if (p < 1) requestAnimationFrame(frame);
    };
    frame(performance.now());
  }, delay);
}

export default function OverviewSection({ section }) {
  const t = useT();
  const gridRef = useRef(null);

  useEffect(() => {
    const grid = gridRef.current;
    if (!grid) return undefined;
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          const counters = e.target.querySelectorAll(".cnt");
          if (e.isIntersecting) {
            counters.forEach((c, i) => countUp(c, i * 180));
          } else {
            counters.forEach((c) => {
              c._run = (c._run || 0) + 1;
              c.textContent = "0";
            });
          }
        });
      },
      { threshold: 0.35 },
    );
    io.observe(grid);
    return () => io.disconnect();
  }, []);

  return (
    <section className="ov" id="overview" data-s="">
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
        <div className="ovg" ref={gridRef}>
          {(section.items ?? []).map((item, i) => (
            <div className={`oc rv${DELAY[i] ?? ""} in`} key={i}>
              <svg className="i">
                <use href={`#${ICONS[i] ?? "chk"}`} />
              </svg>
              <b>
                {/* 숫자는 애니메이션이 직접 바꾸므로 React 가 다시 쓰지 않게 고정값으로 둔다 */}
                <span className="cnt" data-n={item.value} suppressHydrationWarning>
                  0
                </span>
                <small>{t(item.unit)}</small>
              </b>
              <span>{t(item.label)}</span>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
