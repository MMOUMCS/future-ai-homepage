"use client";

// 메인 대표 프로젝트: 4초마다 카드가 한 장씩 왼쪽으로 넘어간다. 마우스를 올리면 멈춘다.
// (시안 partials/home/06-featured.html, main.js featured)
import { useEffect, useRef, useState } from "react";
import { L, Tx, useT } from "@/components/common/Lang";

const INTERVAL_MS = 4000;
const SLIDE_MS = 850;
const GAP_PX = 24;

export default function FeaturedSection({ section, cases }) {
  const t = useT();
  const trackRef = useRef(null);
  const hoverRef = useRef(false);
  const [offset, setOffset] = useState(0); // 맨 앞으로 보낸 카드 수
  const ordered = cases.map((_, i) => cases[(i + offset) % cases.length]);

  useEffect(() => {
    const track = trackRef.current;
    if (!track || cases.length < 2) return undefined;
    let settle;
    const timer = setInterval(() => {
      if (hoverRef.current || document.hidden) return;
      const first = track.firstElementChild;
      const w = first.getBoundingClientRect().width + GAP_PX;
      track.style.transition = "transform .8s cubic-bezier(.2,.8,.2,1)";
      track.style.transform = `translateX(-${w}px)`;
      settle = setTimeout(() => {
        track.style.transition = "none";
        track.style.transform = "none";
        setOffset((o) => (o + 1) % cases.length);
      }, SLIDE_MS);
    }, INTERVAL_MS);
    return () => {
      clearInterval(timer);
      clearTimeout(settle);
    };
  }, [cases.length]);

  return (
    <section className="sec soft" id="featured" data-s="">
      <div className="wrap">
        <div className="sh rv in">
          <div className="lab">{t(section.eyebrow)}</div>
          <h2>
            <Tx v={section.title} />
          </h2>
        </div>
        <div
          className="fcar rv in"
          onMouseEnter={() => (hoverRef.current = true)}
          onMouseLeave={() => (hoverRef.current = false)}
        >
          <div className="ftrack" id="ftrack" ref={trackRef}>
            {ordered.map((c) => (
              <article className="fc" key={c.id}>
                <div className="fci">
                  <i className="pi" style={{ "--p": `url(${c.image?.url ?? ""})`, "--f": `var(--sc-${c.scene ?? "gov"})` }} />
                  <span className="fcl">
                    <svg className="i">
                      <use href={`#${c.icon ?? "bldg"}`} />
                    </svg>
                    <b>{t(c.client)}</b>
                  </span>
                </div>
                <div className="fcb">
                  <small>FEATURED PROJECT</small>
                  <h4>{t(c.title)}</h4>
                  <dl>
                    <dt>
                      <L ko="사업개요" en="Scope" />
                    </dt>
                    <dd>{t(c.summary)}</dd>
                    <dt>
                      <L ko="수행기간" en="Duration" />
                    </dt>
                    <dd>{t(c.period)}</dd>
                  </dl>
                </div>
              </article>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
