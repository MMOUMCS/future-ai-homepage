"use client";

// 시안 2 v16 메인 공통 조각: 줄바꿈 문구, 숫자 올라가기, 섹션 머리.
import { Fragment, useEffect, useRef, useState } from "react";
import { useT } from "@/components/common/Lang";
import { asset } from "@/lib/demo";

/** 사진 기본값 (관리자에서 사진을 올리지 않았을 때) */
export const PHOTO = (name) => asset(`/assets/images/home/v16/${name}.jpg`);

/** "\n" 을 줄바꿈으로. 좁은 화면에서 <br> 을 숨겨도 낱말이 붙지 않도록 앞에 띄어쓰기를 둔다. */
export function Lines({ text }) {
  return (text ?? "").split("\n").map((line, i) => (
    <Fragment key={i}>
      {i > 0 && (
        <>
          {" "}
          <br />
        </>
      )}
      {line}
    </Fragment>
  ));
}

/**
 * 화면에 들어오면 0에서 목표 숫자까지 올린다. 숫자가 아닌 값(예: 20XX)이나 0으로 시작하는 자리 값(000)은 그대로 둔다.
 * 1만 이상만 쉼표를 넣는다 (연도 2016 은 그대로).
 */
export function Count({ value }) {
  const ref = useRef(null);
  const num = /^(0|[1-9]\d{0,8})$/.test(value ?? "") ? Number(value) : null;
  const [shown, setShown] = useState(num === null ? value : 0);
  useEffect(() => {
    if (num === null || !ref.current) return undefined;
    const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
    let raf = 0;
    const io = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting) return;
        io.disconnect();
        const t0 = performance.now();
        const step = (now) => {
          const k = reduce ? 1 : Math.min(1, (now - t0) / 2000);
          setShown(Math.round(num * (1 - Math.pow(1 - k, 3))));
          if (k < 1) raf = requestAnimationFrame(step);
        };
        raf = requestAnimationFrame(step);
      },
      { rootMargin: "0px 0px -10% 0px" },
    );
    io.observe(ref.current);
    return () => {
      io.disconnect();
      cancelAnimationFrame(raf);
    };
  }, [num]);
  const text =
    num === null
      ? value
      : num >= 10000
        ? Number(shown).toLocaleString("ko-KR")
        : String(shown);
  return <b ref={ref}>{text}</b>;
}

/**
 * 섹션 머리: 작은 영문 라벨 + 한글 제목 + 설명.
 * kind: "c" 가운데, "row" 제목 왼쪽·설명 오른쪽
 */
export function Head({ section, kind = "c", className = "" }) {
  const t = useT();
  if (!section) return null;
  return (
    <div className={`v16-tit v16-tit-${kind} rv ${className}`}>
      {kind === "row" ? (
        <>
          <div>
            {section.eyebrow && (
              <span className="v16-lab">{t(section.eyebrow)}</span>
            )}
            <h2>
              <Lines text={t(section.title)} />
            </h2>
          </div>
          {section.lead && (
            <p>
              <Lines text={t(section.lead)} />
            </p>
          )}
        </>
      ) : (
        <>
          {section.eyebrow && (
            <span className="v16-lab">{t(section.eyebrow)}</span>
          )}
          <h2>
            <Lines text={t(section.title)} />
          </h2>
          {section.lead && (
            <p>
              <Lines text={t(section.lead)} />
            </p>
          )}
        </>
      )}
    </div>
  );
}
