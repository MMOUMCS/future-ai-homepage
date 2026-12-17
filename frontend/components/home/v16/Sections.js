"use client";

// 시안 2 v16 메인의 나머지 섹션. 문구는 관리자 [메인] 섹션, 목록은 각 관리 메뉴의 데이터를 쓴다 (docs/api/page-sections.md).
import { useEffect, useRef, useState } from "react";
import { flushSync } from "react-dom";
import NavLink from "@/components/common/NavLink";
import { useLang, useT } from "@/components/common/Lang";
import { useReveal } from "@/components/home/v2/useReveal";
import { Count, Head, Lines, PHOTO } from "./common";
import { BUSINESS } from "./menu";
import { asset } from "@/lib/demo";

function useSection() {
  const ref = useRef(null);
  useReveal(ref);
  return ref;
}

function Logo({ p, t, hidden }) {
  return (
    <li aria-hidden={hidden || undefined}>
      {p.logo ? (
        // eslint-disable-next-line @next/next/no-img-element -- 관리자가 올린 로고 (크기 제각각)
        <img src={asset(p.logo.url)} alt={hidden ? "" : t(p.name)} loading="lazy" />
      ) : (
        <b>{t(p.name)}</b>
      )}
    </li>
  );
}

/** 실적 수치(관리자: 실적 숫자 상자, 앞에서 4개) + 협력 기관 로고 두 줄(위 줄은 왼쪽, 아래 줄은 오른쪽으로 흐름) */
export function TrustV16({ section, partnersSection, partners }) {
  const t = useT();
  const ref = useSection();
  const half = Math.ceil(partners.length / 2);
  const rows =
    partners.length > 5
      ? [partners.slice(0, half), partners.slice(half)]
      : [partners, partners];
  return (
    <section className="v16-trust" id="leader" ref={ref}>
      <div className="wrap">
        <Head section={section} />
        <ul className="v16-nums rv">
          {(section.items ?? []).slice(0, 4).map((it, i) => (
            <li key={i}>
              <div className="n">
                <Count value={it.value} />
                <span>{t(it.unit)}</span>
              </div>
              <p>{t(it.label)}</p>
            </li>
          ))}
        </ul>
      </div>
      {partners.length > 0 && (
        <div
          className="v16-rows rv"
          aria-label={t(partnersSection?.title) || "협력 기관"}
        >
          {rows.map((row, r) => (
            <div className={r ? "v16-row to-r" : "v16-row"} key={r}>
              <ul style={{ "--dur": `${Math.max(30, row.length * 5)}s` }}>
                {row.map((p) => (
                  <Logo
                    key={p.id}
                    p={p}
                    t={t}
                    hidden={r === 1 && rows[0] === rows[1]}
                  />
                ))}
                {row.map((p) => (
                  <Logo key={`d${p.id}`} p={p} t={t} hidden />
                ))}
              </ul>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}

/** 사업영역 사진 카드 5장: 이름·링크는 상단 [사업영역] 메뉴, 소개는 [사업영역] 관리 메뉴의 요약, 사진은 관리자 섹션 사진(순서대로) */
export function BusinessV16({ section, areas }) {
  const t = useT();
  const { lang } = useLang();
  const ref = useSection();
  const lead = Object.fromEntries(areas.map((a) => [a.slug, a.lead]));
  const photos = section.items ?? [];
  return (
    <section className="v16-biz" id="areas" ref={ref}>
      <div className="wrap">
        <Head section={section} kind="row" />
        <div className="v16-bzs">
          {BUSINESS.map((b, i) => (
            <NavLink className="v16-bz rv" href={b.href} key={b.slug}>
              <div
                className="v16-bz-img"
                style={{
                  backgroundImage: `url(${photos[i]?.image?.url ?? PHOTO(b.photo)})`,
                }}
                aria-hidden="true"
              />
              <div className="v16-bz-txt">
                <span>{b.label}</span>
                <h3>{lang === "en" ? b.en : b.ko}</h3>
                {lead[b.slug] && <p>{t(lead[b.slug])}</p>}
                <i aria-hidden="true">→</i>
              </div>
            </NavLink>
          ))}
        </div>
      </div>
    </section>
  );
}

/** 회사 수치 (관리자: 회사 수치, 6개까지): 왼쪽 글은 멈춰 있고 오른쪽 카드 두 줄이 서로 반대로 천천히 움직인다 */
export function FiguresV16({ section }) {
  const t = useT();
  const ref = useSection();
  const cards = useRef(null);
  const [py, setPy] = useState(0);
  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches)
      return undefined;
    const onScroll = () => {
      const el = cards.current;
      if (!el) return;
      const r = el.getBoundingClientRect();
      if (r.top < innerHeight && r.bottom > 0)
        setPy(Math.round((r.top + r.height / 2 - innerHeight / 2) * 0.16));
    };
    addEventListener("scroll", onScroll, { passive: true });
    return () => removeEventListener("scroll", onScroll);
  }, []);
  const items = (section.items ?? []).slice(0, 6);
  const col = (odd) =>
    items
      .map((it, i) => ({ it, i }))
      .filter(({ i }) => i % 2 === (odd ? 1 : 0))
      .map(({ it, i }) => (
        <article className={`v16-gc rv gc-${"abcdef"[i]}`} key={i}>
          <span className="v16-gc-ic" aria-hidden="true" />
          <em>{t(it.label)}</em>
          <div className="v">
            <Count value={it.value} />
            <span>{t(it.unit)}</span>
          </div>
        </article>
      ));
  return (
    <section className="v16-grow" id="overview" ref={ref}>
      <div className="wrap v16-grw">
        <div className="v16-grw-txt rv">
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
          {section.note && <small>{t(section.note)}</small>}
        </div>
        <div className="v16-grw-cards" ref={cards} style={{ "--py": py }}>
          <div className="col c1">{col(false)}</div>
          <div className="col c2">{col(true)}</div>
        </div>
      </div>
    </section>
  );
}

/** 인증·특허 (관리자: 인증·특허) */
export function CertV16({ section }) {
  const t = useT();
  const ref = useSection();
  const items = section.items ?? [];
  if (!items.length) return null;
  return (
    <section className="v16-cert" id="cert" ref={ref}>
      <div className="wrap">
        <div className="v16-cert-in">
          <div className="v16-cert-h rv">
            {section.eyebrow && (
              <span className="v16-lab">{t(section.eyebrow)}</span>
            )}
            <h2>
              <Lines text={t(section.title)} />
            </h2>
            {section.lead && <p>{t(section.lead)}</p>}
          </div>
          <ul className="v16-cert-l rv">
            {items.map((it, i) => (
              <li key={i}>
                <span className="seal" aria-hidden="true">
                  <svg viewBox="0 0 64 64">
                    <circle cx="32" cy="32" r="29" />
                    <circle cx="32" cy="32" r="23" />
                    <path d="M22 33l7 7 14-15" />
                  </svg>
                </span>
                <b>{t(it.title)}</b>
                {it.sub && <small>{t(it.sub)}</small>}
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}

/** 주요 프로젝트: [메인 구축사례] '실제 프로젝트' 앞의 2개는 큰 사진 카드, 나머지는 기관 이름 줄. 관리자가 사진을 올리지 않았으면 v16 기본 사진 */
export function ReferenceV16({ section, cases }) {
  const t = useT();
  const { lang } = useLang();
  const ref = useSection();
  if (!cases.length) return null;
  const [big, rest] = [cases.slice(0, 2), cases.slice(2)];
  const others = [...new Set(rest.map((c) => t(c.client)).filter(Boolean))];
  return (
    <section className="v16-ref" id="reference" ref={ref}>
      <div className="wrap">
        <Head section={section} kind="row" />
        <div className="v16-rf">
          {big.map((c, i) => {
            const m = (t(c.period) ?? "").match(/^(\d+)\s*(.*)$/);
            return (
              <NavLink className="v16-rf-card rv" href="/case/major" key={c.id}>
                <div
                  className="v16-rf-img"
                  style={{
                    backgroundImage: `url(${c.image?.id ? c.image.url : PHOTO(i ? "hero3" : "hero2")})`,
                  }}
                  aria-hidden="true"
                />
                <div className="v16-rf-txt">
                  <span className="v16-rf-org">{t(c.client)}</span>
                  <h3>{t(c.title)}</h3>
                  {c.summary && <p>{t(c.summary)}</p>}
                  {c.period && (
                    <div className="v16-rf-num">
                      {m ? (
                        <>
                          <Count value={m[1]} />
                          <span>{m[2]}</span>
                        </>
                      ) : (
                        <span>{t(c.period)}</span>
                      )}
                    </div>
                  )}
                </div>
              </NavLink>
            );
          })}
        </div>
        <div className="v16-rf-more rv">
          {others.length > 0 && (
            <>
              <b>{lang === "en" ? "Other clients" : "그 외 수행 기관"}</b>
              <ul>
                {others.map((o) => (
                  <li key={o}>{o}</li>
                ))}
              </ul>
            </>
          )}
          <NavLink href="/case/major">
            {lang === "en" ? "All key projects" : "주요 프로젝트 전체 보기"}{" "}
            <span aria-hidden="true">→</span>
          </NavLink>
        </div>
      </div>
    </section>
  );
}

const NEWS_PHOTOS = ["biz1", "hero2", "biz3", "biz2", "hero1", "biz4"];
const SAMPLE_NEWS = [
  ["[예시] 퓨처AI, 공공기관 생성형 AI 운영 사례 발표", "2026-11-20"],
  [
    "[예시] Future AI Suite 신규 버전 공개, 품질 진단·배포 관리 강화",
    "2026-11-13",
  ],
  ["[예시] 업무 특화 LLM SAGE, 국책기관 문서 업무에 적용", "2026-11-04"],
  ["[예시] 데이터 파이프라인 RELAY로 기관 데이터 통합 구축", "2026-10-22"],
  ["[예시] 하반기 공공기관 AI 도입 상담회 안내", "2026-10-08"],
  ["[예시] 메타데이터 카탈로그 ATLAS, 데이터 관리 체계 고도화", "2026-09-15"],
];

/** 퓨처AI 소식: 최근 공지사항 사진 카드가 2초마다 한 장씩 왼쪽으로 넘어간다 (마우스를 올리면 멈춤). 공지가 없으면 [예시] 글 */
export function NewsV16({ section, notices }) {
  const t = useT();
  const { lang } = useLang();
  const ref = useSection();
  const track = useRef(null);
  const busy = useRef(false);
  const hover = useRef(false);
  const timer = useRef(0);
  const sample = !notices.length;
  const rows = sample
    ? SAMPLE_NEWS.map(([title, date], i) => ({
        id: `s${i}`,
        no: i,
        title,
        date,
        href: "/notice",
        tag: "NEWS",
      }))
    : notices.map((n, i) => ({
        id: n.id,
        no: i,
        title: t(n.title),
        date: (n.publishedAt ?? "").slice(0, 10),
        href: `/notice/${n.id}`,
        tag: n.pinned ? "NOTICE" : "NEWS",
      }));

  // 한 장씩 왼쪽으로 민 뒤, 맨 앞 카드를 맨 뒤로 보내고(start + 1) 위치를 되돌린다 → 끝없이 도는 것처럼 보인다
  const [start, setStart] = useState(0);
  const stepW = () => {
    const el = track.current;
    return (
      el.firstElementChild.offsetWidth +
      parseFloat(getComputedStyle(el).columnGap || 0)
    );
  };
  const next = () => {
    const el = track.current;
    if (!el || busy.current || rows.length < 2) return;
    busy.current = true;
    el.style.transition = "transform .7s cubic-bezier(.4,0,.2,1)";
    el.style.transform = `translateX(${-stepW()}px)`;
    setTimeout(() => {
      el.style.transition = "none";
      flushSync(() => setStart((v) => (v + 1) % rows.length));
      el.style.transform = "none";
      busy.current = false;
    }, 720);
  };
  const prev = () => {
    const el = track.current;
    if (!el || busy.current || rows.length < 2) return;
    busy.current = true;
    const w = stepW();
    el.style.transition = "none";
    flushSync(() => setStart((v) => (v - 1 + rows.length) % rows.length));
    el.style.transform = `translateX(${-w}px)`;
    requestAnimationFrame(() =>
      requestAnimationFrame(() => {
        el.style.transition = "transform .7s cubic-bezier(.4,0,.2,1)";
        el.style.transform = "none";
        setTimeout(() => (busy.current = false), 720);
      }),
    );
  };
  const auto = () => {
    clearInterval(timer.current);
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    timer.current = setInterval(() => {
      if (!hover.current && !document.hidden) next();
    }, 2000);
  };
  useEffect(() => {
    auto();
    return () => clearInterval(timer.current);
    // eslint-disable-next-line react-hooks/exhaustive-deps -- 처음 한 번만
  }, []);

  return (
    <section className="v16-pr" id="pr" ref={ref}>
      <div className="wrap">
        <div className="v16-pr-head rv">
          <div>
            {section.eyebrow && (
              <span className="v16-lab">{t(section.eyebrow)}</span>
            )}
            <h2>{t(section.title)}</h2>
          </div>
          {section.lead && <p>{t(section.lead)}</p>}
          <div className="v16-pr-ctrl">
            <button
              type="button"
              aria-label="이전"
              onClick={() => {
                prev();
                auto();
              }}
            >
              ←
            </button>
            <button
              type="button"
              aria-label="다음"
              onClick={() => {
                next();
                auto();
              }}
            >
              →
            </button>
          </div>
        </div>
      </div>
      <div
        className="v16-news rv"
        onMouseEnter={() => (hover.current = true)}
        onMouseLeave={() => (hover.current = false)}
      >
        <ul className="v16-news-track" ref={track}>
          {[...rows.slice(start), ...rows.slice(0, start)].map((n) => (
            <li key={n.id}>
              <NavLink href={n.href}>
                <div className="v16-n-img">
                  <span className="v16-n-tag">{n.tag}</span>
                  {/* eslint-disable-next-line @next/next/no-img-element -- 기본 사진 (공지사항에는 대표 사진이 없음) */}
                  <img
                    src={PHOTO(NEWS_PHOTOS[n.no % NEWS_PHOTOS.length])}
                    alt=""
                    loading="lazy"
                  />
                </div>
                <time>{n.date.replaceAll("-", ".")}</time>
                <b>{n.title}</b>
              </NavLink>
            </li>
          ))}
        </ul>
      </div>
      <div className="wrap v16-pr-foot rv">
        <NavLink className="v16-more-line" href="/notice">
          {lang === "en" ? "All notices" : "공지사항 전체 보기"}{" "}
          <span aria-hidden="true">→</span>
        </NavLink>
        {sample && (
          <small>
            {lang === "en"
              ? "Sample posts shown until a notice is published."
              : "공지사항을 올리기 전까지 [예시] 소식이 보입니다."}
          </small>
        )}
      </div>
    </section>
  );
}
