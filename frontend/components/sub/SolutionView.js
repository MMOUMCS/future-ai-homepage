"use client";

// 솔루션 화면 (시안 2 · 솔루션 리디자인). 시안 원본: project-files/drafts/solution-v1.
// 제품 소개 문구는 관리자 값(GET /api/public/solutions/{slug}), 비교 제목·기능 제목·그림은 고정 값(solutionContent.js, solutionSceneSvg.js)이다.
// 스타일은 styles/sub/20-solution.shadow.css (.sl 안에서만 적용).
import { Fragment, useLayoutEffect, useRef } from "react";
import { useT } from "@/components/common/Lang";
import { asset } from "@/lib/demo";
import NavLink from "@/components/common/NavLink";
import { useRoute } from "@/components/common/Route";
import {
  ADMIN_ICONS,
  ARCH_WHY,
  DIAGRAM_MARK,
  GROUP_LABEL,
  HOW_TITLE,
  ICON_PATHS,
  PITCH,
  ROLE,
  SHORT,
  archMapSvg,
} from "./solutionContent";
import { SOL_SVG } from "./solutionSceneSvg";

/* eslint-disable @next/next/no-img-element -- 관리자가 올린 제품 사진을 시안과 같은 크기·비율로 보여 준다 */

/** 그림 문자열(코드에 고정된 SVG)을 그대로 넣는다 */
const Svg = ({ html, className }) => <div className={className} dangerouslySetInnerHTML={{ __html: html }} />;
/** 등장 효과 지연 */
const delay = (s) => ({ "--d": `${s}s` });
/** **강조** 표시를 뺀 문구 */
const plain = (text) => text.replaceAll("**", "");
/** 줄바꿈(\n)을 <br> 로 */
const lines = (text) =>
  text.split("\n").map((line, i) => (
    <Fragment key={i}>
      {i > 0 && <br />}
      {line}
    </Fragment>
  ));
/** 첫 쉼표 뒤에서 PC 화면만 줄을 바꾼다 */
function commaBreak(text) {
  const at = text.indexOf(", ");
  if (at < 0) return text;
  return (
    <>
      {text.slice(0, at + 1)}
      <br className="br-pc" />
      {text.slice(at + 1)}
    </>
  );
}

/** 라인업·아키텍처에서 보이는 제품 순서 (데이터가 흐르는 순서). 목록에 없는 제품은 관리자 순서대로 뒤에 붙인다 */
const FLOW = ["flux", "relay", "atlas", "prism", "scout", "sage", "pilot", "gate"];
const byFlow = (list) => {
  const rank = (s) => (FLOW.includes(s.slug) ? FLOW.indexOf(s.slug) : FLOW.length);
  return [...list].sort((a, b) => rank(a) - rank(b));
};
const imageOf = (s) => s?.image?.url ?? asset(`/assets/images/solution/products/${s?.slug}.png`);

function Next({ href, eb, label }) {
  return (
    <section className="next">
      <div className="wrap">
        <NavLink className="nx" href={href}>
          <span className="eb">{eb}</span>
          <strong>
            {label} <i>→</i>
          </strong>
        </NavLink>
        <NavLink className="nx" href="/#contact">
          <span className="eb">Contact</span>
          <strong>
            도입 상담하기 <i>→</i>
          </strong>
        </NavLink>
      </div>
    </section>
  );
}

/* ───────────── 제품 상세 ───────────── */

/** 구성도 한 줄. key = 이 제품이 맡는 핵심 단계, ext = 다른 제품으로 넘기는 단계 */
function Lane({ name, steps, mark }) {
  return (
    <div className="dg-lane">
      <span className="ln-name">{name}</span>
      <ol>
        {steps.map((step, i) => {
          const cls = mark.key?.includes(i) ? "key" : mark.ext?.includes(i) ? "ext" : undefined;
          return (
            <li key={i} className={cls}>
              {step}
              {cls === "ext" && mark.extSub && <small>{mark.extSub}</small>}
            </li>
          );
        })}
        {mark.store && <li className="db">{mark.store}</li>}
      </ol>
    </div>
  );
}

/** 구성도. 저장소 칸이 있으면 다음 줄의 핵심 단계까지 점선을 칸 위치를 재서 긋는다 */
function Diagram({ sequence, marks, t }) {
  const ref = useRef(null);
  const hasStore = marks.some((m) => m.store);
  useLayoutEffect(() => {
    const box = ref.current;
    const wire = box?.querySelector(".dg-wire");
    if (!wire) return undefined;
    const draw = () => {
      const from = box.querySelector("li.db");
      const to = from?.closest(".dg-lane")?.parentElement.querySelector(".dg-lane ~ .dg-lane li.key");
      if (!from || !to) return;
      const D = box.getBoundingClientRect();
      const a = from.getBoundingClientRect();
      const b = to.getBoundingClientRect();
      const x1 = a.left + a.width / 2 - D.left;
      const y1 = a.bottom - D.top;
      const x2 = b.left + b.width / 2 - D.left;
      const y2 = b.top - D.top - 2;
      const ym = (y1 + y2) / 2;
      wire.setAttribute("viewBox", `0 0 ${D.width} ${D.height}`);
      const [line, head] = wire.querySelectorAll("path");
      line.setAttribute("d", `M${x1} ${y1}V${ym}H${x2}V${y2 - 6}`);
      head.setAttribute("d", `M${x2 - 5} ${y2 - 9}L${x2} ${y2 - 1}L${x2 + 5} ${y2 - 9}`);
    };
    draw();
    const ro = new ResizeObserver(draw);
    ro.observe(box);
    return () => ro.disconnect();
  }, [sequence]);

  return (
    <div className="dg-box rv">
      <div className="dg-scroll">
        <div className="dg-in" ref={ref}>
          {sequence.map((lane, i) => (
            <Fragment key={i}>
              {i > 0 && <div className="gap" />}
              <Lane name={t(lane.name)} steps={lane.steps.map((s) => t(s))} mark={marks[i] ?? {}} />
            </Fragment>
          ))}
          {hasStore && (
            <svg className="dg-wire" aria-hidden="true">
              <path />
              <path className="h" />
            </svg>
          )}
        </div>
      </div>
    </div>
  );
}

/** 제품 탭: 가운데 정렬, 좁으면 가로로 밀어서 보고 켜진 탭을 탭 줄 가운데로 */
function ProductTabs({ solutions, current }) {
  const ref = useRef(null);
  useLayoutEffect(() => {
    const bar = ref.current;
    const on = bar?.querySelector(".on");
    if (bar && on) bar.scrollLeft += on.getBoundingClientRect().left - bar.getBoundingClientRect().left - (bar.clientWidth - on.offsetWidth) / 2;
  }, [current]);
  return (
    <nav className="sl-ptab" aria-label="제품">
      <div className="wrap">
        <div className="pt-in" ref={ref}>
          {solutions.map((s) => (
            <NavLink key={s.slug} className={s.slug === current ? "on" : undefined} href={`/solution/${s.slug}`}>
              {s.name}
            </NavLink>
          ))}
        </div>
      </div>
    </nav>
  );
}

/**
 * 제품 상세: 소개 → 기존 방식 비교 → 주요 기능 3가지 → 구성도 → 관리 기능·성능 확인 항목 → 다음 제품
 * @param {object} props
 * @param {object} props.solution PublicSolution
 * @param {object[]} props.solutions 제품 탭용 요약 목록 (관리자 순서)
 */
export function SolutionProductView({ solution: p, solutions }) {
  const t = useT();
  const c = p.content ?? {};
  const pitch = PITCH[p.slug];
  const pics = SOL_SVG[p.slug];
  const group = GROUP_LABEL[p.groupCode]?.[0] ?? p.groupCode;
  const index = solutions.findIndex((s) => s.slug === p.slug);
  const next = index >= 0 && index < solutions.length - 1 ? solutions[index + 1] : null;
  const perf = t(p.performance).split(/\s*·\s*/).filter(Boolean);
  const icons = ADMIN_ICONS[p.slug] ?? [];
  const features = (c.features ?? []).slice(0, 3);

  return (
    <div className="sl">
      <ProductTabs solutions={solutions} current={p.slug} />

      <section className="sec pi">
        <div className="wrap">
          <div className="pi-img rv">
            <img src={imageOf(p)} alt={p.image?.alt || `${p.name} 제품 이미지`} />
          </div>
          <div className="pi-txt rv" style={delay(0.1)}>
            <span className="eb">{`${group} · ${SHORT[p.slug] ?? t(p.function)}`}</span>
            <h2 className="pi-name">{p.name}</h2>
            <p className="pi-one">{pitch?.lead ?? t(p.background)}</p>
            <ul className="pi-adv">
              {(c.advantages ?? []).map((a, i) => (
                <li key={i}>
                  <i />
                  {t(a)}
                </li>
              ))}
            </ul>
            <dl className="pi-io">
              <div>
                <dt>넣는 것</dt>
                <dd>{(c.inputs ?? []).map((x) => t(x)).join(" · ")}</dd>
              </div>
              <div>
                <dt>받는 것</dt>
                <dd>{t(p.output)}</dd>
              </div>
            </dl>
          </div>
        </div>
      </section>

      {pitch && pics && (
        <section className="sec ba">
          <div className="wrap">
            <div className="head-c rv">
              <span className="eb">{`Why ${p.name}`}</span>
              <h2 className="h2">{commaBreak(plain(pitch.title))}</h2>
            </div>
            <div className="ba-grid">
              <article className="bc before rv">
                <span className="bc-tag">기존 방식</span>
                <Svg className="pic" html={pics.before} />
                <ul>
                  {pitch.rows.map((r, i) => (
                    <li key={i}>{r[0]}</li>
                  ))}
                </ul>
              </article>
              <article className="bc after rv" style={delay(0.1)}>
                <span className="bc-tag">{p.name}</span>
                <Svg className="pic" html={pics.after} />
                <ul>
                  {pitch.rows.map((r, i) => (
                    <li key={i}>{r[1]}</li>
                  ))}
                </ul>
              </article>
            </div>
          </div>
        </section>
      )}

      <section className="sec hw">
        <div className="wrap">
          <div className="head-c rv">
            <span className="eb">How it works</span>
            <h2 className="h2">{lines(HOW_TITLE[p.slug] ?? "주요 기능")}</h2>
          </div>
          <div className="hw-grid">
            {features.map((f, i) => (
              <article key={i} className="hc rv" style={delay(i * 0.1)}>
                {pics?.how[i] && <Svg className="pic" html={pics.how[i]} />}
                <div className="txt">
                  <span className="no">{`0${i + 1}`}</span>
                  <h3>{t(f.title)}</h3>
                  <p>{t(f.description)}</p>
                </div>
              </article>
            ))}
          </div>
          {pics && <p className="sl-note rv">그림 속 이름과 문구는 예시입니다.</p>}
        </div>
      </section>

      {c.sequence?.length > 0 && (
        <section className="sec dg">
          <div className="wrap">
            <div className="head-c rv">
              <span className="eb">System Diagram</span>
              <h2 className="h2">구성도</h2>
              {c.linkageNote && <p>{t(c.linkageNote)}</p>}
            </div>
            <Diagram sequence={c.sequence} marks={DIAGRAM_MARK[p.slug] ?? []} t={t} />
            <p className="sl-note">구성도는 개념도이며 실제 구축 환경에 따라 달라질 수 있습니다.</p>
          </div>
        </section>
      )}

      <section className="sec ad">
        <div className="wrap">
          <div className="head-c rv">
            <span className="eb">Admin</span>
            <h2 className="h2">운영자가 관리하는 것</h2>
          </div>
          <div className="ad-grid">
            {(c.adminFeatures ?? []).map((a, i) => (
              <div key={i} className="ac rv" style={delay(i * 0.06)}>
                <svg
                  viewBox="0 0 48 48"
                  className="ic"
                  aria-hidden="true"
                  dangerouslySetInnerHTML={{ __html: ICON_PATHS[icons[i]] ?? ICON_PATHS.gear }}
                />
                <b>{t(a)}</b>
              </div>
            ))}
          </div>
          {perf.length > 0 && (
            <div className="perf rv">
              <span>성능 확인 항목</span>
              {perf.map((x, i) => (
                <Fragment key={i}>
                  {i > 0 && <i />}
                  <b>{x}</b>
                </Fragment>
              ))}
              <em>측정 진행 중</em>
            </div>
          )}
        </div>
      </section>

      {next ? (
        <Next href={`/solution/${next.slug}`} eb="Next" label={next.name} />
      ) : (
        <Next href="/solution/arch" eb="Next" label="통합 아키텍처" />
      )}
    </div>
  );
}

/* ───────────── 통합 아키텍처 ───────────── */

/**
 * 통합 아키텍처: 흐름 그림 한 장(3단계) → 단계 설명 → 하나로 쓰면 달라지는 점
 * @param {object} props
 * @param {object[]} props.solutions 제품 상세 목록 (사진 주소용)
 */
export function SolutionArchView({ solutions }) {
  const { navigate } = useRoute();
  const bySlug = Object.fromEntries(solutions.map((s) => [s.slug, s]));
  const svg = archMapSvg((slug) => imageOf(bySlug[slug] ?? { slug }));

  // 그림 속 제품 칸은 <a> 이므로 누르면 사이트 안 이동으로 바꾼다
  const onClick = (e) => {
    const a = e.target.closest?.("a.nd");
    const href = a?.getAttribute("href");
    if (!href || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    e.preventDefault();
    navigate(href);
  };

  return (
    <div className="sl">
      <section className="sec ar2">
        <div className="wrap">
          <div className="head-c rv">
            <span className="eb">Architecture</span>
            <h2 className="h2">
              따로 쓰던 도구를
              <br />
              하나의 흐름으로
            </h2>
            <p>업무가 들어와 사용자에게 닿기까지, 세 단계로 이어집니다.</p>
          </div>
          <div className="map-box rv">
            <div className="map-sc" onClick={onClick} dangerouslySetInnerHTML={{ __html: svg }} />
            <span className="swipe">옆으로 밀어서 보기 →</span>
          </div>
          <div className="map-legend rv">
            <span>
              <i className="lp" />
              FUTURE AI 제품
            </span>
            <span>
              <i className="le" />
              고객 시스템
            </span>
            <span>
              <i className="ls" />
              곁에서 돕는 연결
            </span>
          </div>
          <ol className="s3">
            {[
              ["업무·지식", "반복 업무를 자동으로 처리하고, 지식과 인사이트를 쌓습니다."],
              ["지능형 운영", "상황을 지켜보고, 판단을 돕고, 조치를 실행합니다."],
              ["보안 접근", "권한과 민감정보를 확인한 뒤 AI를 엽니다."],
            ].map(([h, d], i) => (
              <li key={h} className="rv" style={delay(i * 0.06)}>
                <span>{i + 1}</span>
                <div>
                  <h3>{h}</h3>
                  <p>{d}</p>
                </div>
              </li>
            ))}
          </ol>
          <p className="sl-note rv">구성도는 논리 구성이며 실제 구축 환경에 따라 달라질 수 있습니다.</p>
        </div>
      </section>

      <section className="sec why4">
        <div className="wrap">
          <div className="head-c rv">
            <span className="eb">Why One Suite</span>
            <h2 className="h2">하나로 쓰면 달라지는 점</h2>
          </div>
          <div className="w4">
            {ARCH_WHY.map((w, i) => (
              <article key={w.title} className="wk rv" style={delay(i * 0.06)}>
                <Svg className="pic" html={w.svg} />
                <h3>{w.title}</h3>
                <p>{w.text}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <Next href="/solution/suite" eb="Next" label="FUTURE AI SUITE" />
    </div>
  );
}

/* ───────────── FUTURE AI SUITE ───────────── */

/** 구성 패키지 (공급 단위는 확인 후 확정) */
const PACKAGES = [
  { title: "업무·지식", slugs: ["flux", "relay", "atlas", "prism"], text: "업무 자동화와 지식·분석 기반을 마련합니다." },
  { title: "지능형 운영", slugs: ["scout", "sage", "pilot"], text: "감시·판단·조치로 이어지는 운영 흐름을 검증합니다." },
  { title: "통합 구축", all: true, text: "업무 자동화부터 AI 보안까지 함께 설계합니다." },
];

/**
 * FUTURE AI SUITE: 8개 제품 한 줄 라인업(아래 괄호로 묶음) → 구성 패키지
 * @param {object} props
 * @param {object[]} props.solutions 제품 상세 목록
 */
export function SolutionSuiteView({ solutions }) {
  const t = useT();
  const list = byFlow(solutions);
  const groups = [];
  list.forEach((s) => {
    const last = groups.at(-1);
    if (last?.code === s.groupCode) last.items.push(s);
    else groups.push({ code: s.groupCode, items: [s] });
  });
  let col = 1;
  const bySlug = Object.fromEntries(list.map((s) => [s.slug, s]));

  return (
    <div className="sl">
      <section className="sec lu">
        <div className="wrap">
          <div className="head-c rv">
            <span className="eb">Overview</span>
            <h2 className="h2">FUTURE AI SUITE</h2>
            <p>
              업무 자동화부터 실시간 감시, 의사결정 지원과 AI 보안까지.
              <br />
              {`${list.length}개 제품이 하나의 제품군으로 연결됩니다.`}
            </p>
          </div>
          <div className="lineup" style={{ "--n": list.length }}>
            {groups.map((g) => {
              const start = col;
              col += g.items.length;
              return (
                <div key={g.code} className="lu-g">
                  {g.items.map((s) => (
                    <NavLink key={s.slug} className="lu-c rv" style={delay(list.indexOf(s) * 0.05)} href={`/solution/${s.slug}`}>
                      <div className="lu-img">
                        <img src={imageOf(s)} alt={`${s.name} 제품 이미지`} />
                      </div>
                      <b>{s.name}</b>
                      <span>{ROLE[s.slug] ?? t(s.function)}</span>
                    </NavLink>
                  ))}
                  <div className="lu-br" style={{ gridColumn: `${start} / span ${g.items.length}` }}>
                    <b>{GROUP_LABEL[g.code]?.[1] ?? g.code}</b>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      <section className="sec pk3">
        <div className="wrap">
          <div className="head-c rv">
            <span className="eb">Package</span>
            <h2 className="h2">구성 패키지</h2>
          </div>
          <div className="pk3-grid">
            {PACKAGES.map((pk, i) => {
              const items = pk.all ? list : pk.slugs.map((s) => bySlug[s]).filter(Boolean);
              return (
                <div key={pk.title} className={pk.all ? "pc3 all rv" : "pc3 rv"} style={delay(i * 0.08)}>
                  <div className="th">
                    {items.map((s) => (
                      <img key={s.slug} src={imageOf(s)} alt={s.name} />
                    ))}
                  </div>
                  <h3>
                    {pk.title}
                    {pk.all && <em>{`${list.length}종 전체`}</em>}
                  </h3>
                  <p>{pk.text}</p>
                </div>
              );
            })}
          </div>
          <p className="sl-note rv">공급 단위, 라이선스, 구축·운영 분담은 확인 후 확정합니다.</p>
        </div>
      </section>

      <Next href="/solution/products" eb="Products" label="제품별 상세 보기" />
    </div>
  );
}
