"use client";

// 시안 2 v16 첫 화면: 실사 사진 슬라이드(천천히 확대) + 한글 큰 제목 + 버튼 2개 + 아래 바로가기 3칸.
// 문구·사진은 관리자 [메인 > 첫 화면]. 슬라이드 사진이 없으면 공통 배경, 그것도 없으면 기본 사진을 쓴다.
// 바로가기 이름은 상단 메뉴(components/common/Header.js)와 같은 이름을 쓴다.
import { useEffect, useState } from "react";
import NavLink from "@/components/common/NavLink";
import { useLang, useT } from "@/components/common/Lang";
import { Lines, PHOTO } from "./common";

const INTERVAL = 6000;
const QUICK = [
  [
    "/solution/suite",
    "솔루션",
    "Solutions",
    "FUTURE AI SUITE 8종",
    "8 FUTURE AI SUITE products",
  ],
  [
    "/case/glance",
    "구축사례",
    "References",
    "공공·국책기관 사업",
    "Public-sector projects",
  ],
  ["/#contact", "문의하기", "Contact", "도입 및 사업 상담", "Consultation"],
];

export default function HeroV16({ hero }) {
  const t = useT();
  const { lang } = useLang();
  const slides = hero?.items ?? [];
  const [cur, setCur] = useState(0);

  // 6초마다 다음 장 (점·화살표를 누르면 그때부터 다시 6초)
  useEffect(() => {
    if (
      slides.length < 2 ||
      matchMedia("(prefers-reduced-motion: reduce)").matches
    )
      return undefined;
    const id = setTimeout(
      () => setCur((c) => (c + 1) % slides.length),
      INTERVAL,
    );
    return () => clearTimeout(id);
  }, [cur, slides.length]);

  if (!slides.length) return null;
  const go = (n) => setCur((n + slides.length) % slides.length);
  const bg = (s, i) =>
    s.image?.url ?? hero.image?.url ?? PHOTO(`hero${(i % 3) + 1}`);
  const en = lang === "en";

  return (
    <section className="v16-hero" id="visual">
      <div className="v16-h-bgs" aria-hidden="true">
        {slides.map((s, i) => (
          <div
            key={i}
            className={i === cur ? "v16-h-bg on" : "v16-h-bg"}
            style={{ backgroundImage: `url(${bg(s, i)})` }}
          />
        ))}
      </div>
      <div className="v16-shade" aria-hidden="true" />
      <div className="wrap v16-h-in">
        <div className="v16-slides">
          {slides.map((s, i) => (
            <div
              className={i === cur ? "v16-slide on" : "v16-slide"}
              key={i}
              aria-hidden={i !== cur}
            >
              {s.label && <span className="v16-kicker">{t(s.label)}</span>}
              {i === 0 ? (
                <h1>
                  <Lines text={t(s.title)} />
                </h1>
              ) : (
                <p className="v16-h1">
                  <Lines text={t(s.title)} />
                </p>
              )}
              {s.description && (
                <p>
                  <Lines text={t(s.description)} />
                </p>
              )}
            </div>
          ))}
        </div>
        <div className="v16-h-btns">
          <NavLink className="v16-btn-fill" href="/business/genai">
            {en ? "Business areas" : "사업영역 보기"}
          </NavLink>
          <a className="v16-btn-line" href="#demo">
            {en ? "Try the AI answer" : "AI 답변 체험하기"}{" "}
            <span aria-hidden="true">→</span>
          </a>
        </div>
      </div>
      <div className="wrap v16-h-bar">
        {slides.length > 1 ? (
          <div className="v16-ctrl">
            <span className="v16-count">
              <b>{String(cur + 1).padStart(2, "0")}</b> /{" "}
              {String(slides.length).padStart(2, "0")}
            </span>
            <span className="v16-dots">
              {slides.map((_, i) => (
                <button
                  key={i}
                  type="button"
                  className={i === cur ? "on" : ""}
                  onClick={() => go(i)}
                  aria-label={`${i + 1}번 슬라이드`}
                />
              ))}
            </span>
            <button
              type="button"
              className="v16-arr"
              onClick={() => go(cur - 1)}
              aria-label="이전"
            >
              ←
            </button>
            <button
              type="button"
              className="v16-arr"
              onClick={() => go(cur + 1)}
              aria-label="다음"
            >
              →
            </button>
          </div>
        ) : (
          <span />
        )}
        <ul className="v16-quick">
          {QUICK.map(([href, ko, enName, sub, enSub]) => (
            <li key={href}>
              <NavLink href={href}>
                <b>{en ? enName : ko}</b>
                <span>{en ? enSub : sub}</span>
              </NavLink>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
