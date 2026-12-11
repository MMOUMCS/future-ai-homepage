"use client";

// 시안 2: 히어로 바로 아래 고객사 로고 띠. 로고는 관리자 [협력 기관] 메뉴에서 올린 이미지.
// - 로고가 적으면(한 줄에 다 들어가면) 가운데 고르게 나눠 세우고, 많으면 왼쪽으로 천천히 흐른다.
// - 로고 이미지를 아직 안 올린 기관은 이름 글자로 대신 보여 준다.
import { useEffect, useRef, useState } from "react";
import { useT } from "@/components/common/Lang";

const SLOT = 168; // 로고 한 칸의 최소 너비(px). 이보다 좁아지면 흐르는 띠로 바꾼다.

function Logo({ p, t }) {
  if (p.logo) {
    // eslint-disable-next-line @next/next/no-img-element -- 관리자가 올린 로고 (크기 제각각)
    return <img src={p.logo.url} alt={t(p.name)} loading="lazy" />;
  }
  return <span className="lb-name">{t(p.name)}</span>;
}

/** always: 개수와 관계없이 늘 흐르게 한다 (시안 2 v8) */
export default function LogoBand({ section, partners, always = false }) {
  const t = useT();
  const ref = useRef(null);
  const [flow, setFlow] = useState(false);
  const count = partners.length;

  useEffect(() => {
    const el = ref.current;
    if (!el) return undefined;
    const check = () => setFlow(always || count * SLOT > el.clientWidth);
    check();
    const ro = new ResizeObserver(check);
    ro.observe(el);
    return () => ro.disconnect();
  }, [count, always]);

  if (!count) return null;
  const list = flow ? [...partners, ...partners] : partners;
  // 흐르는 속도는 개수에 비례 (한 개당 3초)
  const style = flow ? { "--lb-dur": `${count * 3}s` } : { "--lb-n": count };

  return (
    <section className={flow ? "lb flow" : "lb"} id="partners" aria-label={t(section?.title) || "고객사"}>
      <div className="wrap" ref={ref}>
        <ul className="lb-row" style={style}>
          {list.map((p, i) => (
            <li key={`${p.id}-${i}`} aria-hidden={i >= count ? true : undefined}>
              <Logo p={p} t={t} />
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
