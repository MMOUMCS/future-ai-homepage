"use client";

// 사업영역 상세 본문 (시안 2 · 생성형 AI 리디자인 v3). 내용은 GET /api/public/business-areas/{slug} 값이다.
// 개요(제목·설명·흐름 그림) → 강점 카드(그림·제목·항목) → 제공 서비스(그림·문구) → [로드맵·시나리오] → 관련 솔루션 → 다음 영역·상담.
// 카드 그림 순서: 관리자가 올린 사진 → 영역별 기본 그림(businessScenes.js) → 시안 기본 사진 → 아이콘. 개요는 기본 그림이 사진보다 먼저.
import { useLayoutEffect, useRef } from "react";
import { RichText, useT } from "@/components/common/Lang";
import NavLink from "@/components/common/NavLink";
import { solutionImage } from "@/lib/content/designDefaults";
import { asset } from "@/lib/demo";
import { BUSINESS_SCENES } from "./businessScenes";
import { Icon48 } from "./icons";

/* eslint-disable @next/next/no-img-element -- 관리자가 올린 이미지를 시안과 같은 크기·비율로 보여 준다 */

/** 관리자가 직접 올린 사진인지 (시안 기본 사진은 id 가 없다) */
const uploaded = (img) => Boolean(img?.url && img.id != null);

/** 이름 뒤 조사 은/는 (받침이 있으면 은) */
function topic(name) {
  const c = name.charCodeAt(name.length - 1);
  return c >= 0xac00 && c <= 0xd7a3 && (c - 0xac00) % 28 ? "은" : "는";
}

/** 개요 흐름 그림: 업무 문서 → 생성형 AI → 근거 있는 답변. 점선은 그림 사이 빈 칸 가운데에 놓는다 */
function FlowScene() {
  const ref = useRef(null);
  useLayoutEffect(() => {
    const box = ref.current;
    if (!box) return undefined;
    const wires = box.querySelectorAll(".bz-wire");
    const parts = box.querySelectorAll(".bz-docs,.bz-core,.bz-ans");
    const place = () => {
      const vertical = getComputedStyle(box).gridTemplateColumns.split(" ").length < 3;
      if (vertical) {
        wires.forEach((w) => w.removeAttribute("style"));
        return;
      }
      const f = box.getBoundingClientRect();
      const r = [...parts].map((p) => p.getBoundingClientRect());
      wires.forEach((w, i) => {
        const L = r[i];
        const R = r[i + 1];
        const gap = R.left - L.right;
        const len = gap * 0.6;
        w.style.left = `${L.right - f.left + (gap - len) / 2}px`;
        w.style.width = `${len}px`;
        w.style.top = `${(L.top + L.bottom) / 2 - f.top - 1}px`;
      });
    };
    place();
    const ro = new ResizeObserver(place);
    ro.observe(box);
    return () => ro.disconnect();
  }, []);

  return (
    <div className="bz-flow rv" ref={ref} role="img" aria-label="업무 문서에서 근거를 찾아 생성형 AI가 출처가 붙은 답변을 만드는 흐름">
      <span className="bz-wire" />
      <span className="bz-wire" />
      <div className="bz-fn">
        <div className="bz-docs">
          <i />
          <i />
          <i />
        </div>
        <small>Documents</small>
        <b>업무 문서</b>
      </div>
      <div className="bz-fn">
        <div className="bz-core">
          <div className="bz-chip">
            <svg viewBox="0 0 48 48">
              <rect x="12" y="12" width="24" height="24" rx="4" />
              <path d="M18 6v6M24 6v6M30 6v6M18 36v6M24 36v6M30 36v6M6 18h6M6 24h6M6 30h6M36 18h6M36 24h6M36 30h6" />
              <path d="M19 29l3.5-10h3L29 29M20.5 25.5h7" />
            </svg>
          </div>
        </div>
        <small>Generative AI</small>
        <b>생성형 AI</b>
      </div>
      <div className="bz-fn">
        <div className="bz-ans">
          <i />
          <i />
          <i />
          <em>출처 2건</em>
          <span className="bz-ok">
            <svg viewBox="0 0 16 16">
              <path d="M3.5 8.5l3 3 6-7" />
            </svg>
          </span>
        </div>
        <small>Answer</small>
        <b>근거 있는 답변</b>
      </div>
    </div>
  );
}

/** 카드 그림 칸: 올린 사진 → 기본 그림 → 시안 사진 → 아이콘 */
function Pic({ image, scene, icon, alt }) {
  if (uploaded(image)) return <img className="bz-photo" src={image.url} alt={alt} />;
  if (scene) return scene;
  if (image?.url) return <img className="bz-photo" src={image.url} alt={alt} />;
  return <span className="bz-icon">{icon && <Icon48 name={icon} line />}</span>;
}

export default function BusinessView({ area }) {
  const t = useT();
  const name = t(area.name);
  const scenes = BUSINESS_SCENES[area.slug] ?? {};
  const { whyCards = [], offerings = [], roadmap = [], scenarios = [] } = area.content ?? {};
  // 개요: 영역별 기본 그림이 먼저, 그림이 없는 영역만 관리자 사진 (위 큰 사진과 사진이 겹쳐 보이지 않게)
  const hasScene = Boolean(scenes.flow || scenes.overview);
  const showBanner = !hasScene && area.bannerImage?.url;

  return (
    <div className="bz">
      {/* 1. 개요 */}
      <section className="bz-sec">
        <div className="wrap">
          <div className="bz-head rv">
            <span className="bz-eb">Overview</span>
            <h2>{t(area.title)}</h2>
            <p>{t(area.overview)}</p>
          </div>
          {scenes.flow && <FlowScene />}
          {scenes.overview && (
            <div className={`bz-ovv rv${scenes.kind ? ` bz-ovv-${scenes.kind}` : ""}`} role="img" aria-label={scenes.aria}>
              <div className="bz-ovv-in">{scenes.overview}</div>
            </div>
          )}
          {showBanner && <img className="bz-banner rv" src={area.bannerImage.url} alt={`${name} 배너`} />}
        </div>
      </section>

      {/* 2. 강점 */}
      {whyCards.length > 0 && (
        <section className="bz-sec bz-why">
          <div className="wrap">
            <div className="bz-head rv">
              <span className="bz-eb">Why FUTURE AI</span>
              <h2>
                {t({ ko: `FUTURE AI ${name}${topic(name)}`, en: `What makes FUTURE AI ${name}` })}
                <br />
                {t({ ko: "이렇게 다릅니다", en: "different" })}
              </h2>
            </div>
            <div className="bz-why-grid">
              {whyCards.map((w, i) => (
                <article className="bz-wc rv" style={{ "--d": `${(i % 2) * 0.1}s` }} key={i}>
                  <div className="bz-pic">
                    <Pic image={w.image} scene={scenes.why?.[i]} icon={w.icon} alt={t(w.title)} />
                  </div>
                  <div className="bz-txt">
                    <span className="bz-no">{`0${i + 1}`}</span>
                    <h3>{t(w.title)}</h3>
                    <ul>
                      {w.items.map((x, j) => (
                        <li key={j}>{t(x)}</li>
                      ))}
                    </ul>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* 3. 제공 서비스 */}
      {offerings.length > 0 && (
        <section className="bz-sec">
          <div className="wrap">
            <div className="bz-head rv">
              <span className="bz-eb">Service Offering</span>
              <h2>{t({ ko: "이런 일을 해 드립니다", en: "What we deliver" })}</h2>
            </div>
            <div className="bz-of-grid">
              {offerings.map((o, i) => (
                <div className="bz-of rv" style={{ "--d": `${i * 0.08}s` }} key={i}>
                  <div className="bz-pic">
                    <Pic scene={scenes.offerings?.[i]} icon={o.icon} />
                  </div>
                  <span className="bz-no">{`0${i + 1}`}</span>
                  <p>
                    <RichText text={t(o.text)} />
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* 로드맵·시나리오 (값이 있는 영역만, 기존 모양 그대로) */}
      {(roadmap.length > 0 || scenarios.length > 0) && (
        <section className="bz-sec bz-more">
          <div className="wrap">
            {roadmap.length > 0 && (
              <>
                <h2 className="title-h rv">도입 검토 로드맵</h2>
                <div className="steps rv">
                  {roadmap.map((s, i) => (
                    <div className="stp" key={i}>
                      <span className="no">{`STEP 0${i + 1}`}</span>
                      <h3>{t(s.title)}</h3>
                      <p>{t(s.description)}</p>
                      <span className="dl">{t(s.deliverable)}</span>
                    </div>
                  ))}
                </div>
              </>
            )}
            {scenarios.length > 0 && (
              <>
                <h2 className="title-h rv">업무 적용 시나리오</h2>
                <div className="panel rv">
                  <div className="scn">
                    {scenarios.map((s, i) => (
                      <div className="sc" key={i}>
                        <span className="k">{s.tag}</span>
                        <h4>{t(s.title)}</h4>
                        <dl>
                          <dt>대상</dt>
                          <dd>{t(s.target)}</dd>
                          <dt>흐름</dt>
                          <dd>{t(s.flow)}</dd>
                        </dl>
                      </div>
                    ))}
                  </div>
                </div>
              </>
            )}
          </div>
        </section>
      )}

      {/* 4. 관련 솔루션 */}
      {area.solutions.length > 0 && (
        <section className="bz-sec bz-sol">
          <div className="wrap">
            <div className="bz-head rv">
              <span className="bz-eb">Related Solutions</span>
              <h2>{t({ ko: "관련 솔루션", en: "Related Solutions" })}</h2>
            </div>
            <div className="bz-sol-grid">
              {area.solutions.map((s, i) => {
                const img = asset(solutionImage(s.slug));
                return (
                  <NavLink className="bz-sc rv" style={{ "--d": `${i * 0.08}s` }} href={`/solution/${s.slug}`} key={s.slug}>
                    <div className="bz-img">{img ? <img src={img} alt={s.name} /> : <b>{s.name}</b>}</div>
                    <b>{s.name}</b>
                    <em>{t(s.function)}</em>
                  </NavLink>
                );
              })}
            </div>
          </div>
        </section>
      )}

      {/* 5. 다음 영역 · 도입 상담 */}
      <section className="bz-next">
        <div className="wrap">
          {area.next && (
            <NavLink className="bz-nx" href={`/business/${area.next.slug}`}>
              <span className="bz-eb">Next</span>
              <strong>
                {t(area.next.name)} <i>→</i>
              </strong>
            </NavLink>
          )}
          <NavLink className="bz-nx" href="/#contact">
            <span className="bz-eb">Contact</span>
            <strong>
              {t({ ko: "도입 상담하기", en: "Talk to us" })} <i>→</i>
            </strong>
          </NavLink>
        </div>
      </section>
    </div>
  );
}
