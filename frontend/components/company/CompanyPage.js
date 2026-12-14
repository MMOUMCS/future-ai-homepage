"use client";

// 회사소개 화면 (시안 2 회사소개 v4: 흰 바탕 문서형, 섹션마다 "왼쪽 번호·이름 / 오른쪽 내용" 같은 틀)
// 문구는 관리자 편집(page_section company/*), 연혁·협력 기관은 각자의 목록 API 값이다.
// 사진은 관리자 [사진 띠] 1·2번째 사진(비전 아래, 핵심사업 위). 아이콘은 순서대로 코드에 고정한다.
// 경영 원칙(principles)은 이 화면에 표시하지 않는다 (관리자 데이터는 그대로 둔다).
import { useEffect, useState } from "react";
import { L, RichText, Tx, useT } from "@/components/common/Lang";
import NavLink from "@/components/common/NavLink";
import { asset } from "@/lib/demo";
import { useRoute } from "@/components/common/Route";

const NAV = [
  { t: "about", href: "/company", ko: "회사 개요", en: "Company Overview" },
  { t: "vision", href: "/company#vision", ko: "비전 및 핵심가치", en: "Vision & Values" },
  { t: "history", href: "/company#history", ko: "연혁 및 조직", en: "History & Organization" },
  { t: "core-business", href: "/company#core-business", ko: "핵심사업", en: "Core Business" },
];

// 작은 선 아이콘 (24×24, stroke). 순서대로 쓴다.
const ICON = {
  bldg: "M5 21V5l8-2v18M13 9h6v12M3 21h18M8 8h2M8 12h2M8 16h2M16 13h1M16 17h1",
  cal: "M6 5h12a2 2 0 0 1 2 2v11a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2zM4 10h16M9 3v4M15 3v4",
  user: "M12 11.5a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7zM5 20c.8-3.6 3.5-5.5 7-5.5s6.2 1.9 7 5.5",
  team: "M9 11a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM3 20c.6-3.2 2.9-5 6-5s5.4 1.8 6 5M15.5 5.2a3 3 0 0 1 0 5.6M17.5 15.3c1.8.6 3 2.1 3.5 4.7",
  db: "M5 6c0-1.5 3.1-2.8 7-2.8s7 1.3 7 2.8-3.1 2.8-7 2.8S5 7.5 5 6zM5 6v12c0 1.5 3.1 2.8 7 2.8s7-1.3 7-2.8V6M5 12c0 1.5 3.1 2.8 7 2.8s7-1.3 7-2.8",
  shield: "M12 3l7 3v5.5c0 4.3-3 7.7-7 9.5-4-1.8-7-5.2-7-9.5V6zM8.8 12.2l2.3 2.3 4.2-4.5",
  up: "M4 17l5-5 4 4 7-8M15 8h5v5",
  doc: "M7 3h7l4 4v14H7zM14 3v4h4M10 12h5M10 16h5",
  layers: "M12 4l8 4-8 4-8-4zM4 12l8 4 8-4M4 16l8 4 8-4",
  lines: "M4 7h16M4 12h16M4 17h10",
  build: "M14.5 6.5l3 3L9 18H6v-3zM13 8l3 3",
  link: "M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1",
  gear: "M12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM12 3v3M12 18v3M3 12h3M18 12h3M5.6 5.6l2.1 2.1M16.3 16.3l2.1 2.1M5.6 18.4l2.1-2.1M16.3 7.7l2.1-2.1",
};
const FACT_ICONS = ["bldg", "cal", "user", "team"];
const VALUE_ICONS = ["user", "db", "shield", "up"];
const CORE_ICONS = ["doc", "db", "layers"];
const STEP_ICONS = ["lines", "build", "link", "gear"];

const Icon = ({ name }) => (
  <svg className="ic" viewBox="0 0 24 24" aria-hidden="true">
    <path d={ICON[name] ?? ICON.gear} />
  </svg>
);
const pick = (list, i) => list[i % list.length];
/** 시안의 회사소개 CTA는 한 줄 제목이라 줄바꿈을 공백으로 바꾼다 (메인 문의 섹션과 같은 문구를 쓴다) */
const oneLine = (text) => text.replace(/\n/g, " ");

/** 섹션 공통 틀: 왼쪽 번호·이름, 오른쪽 내용 */
function Block({ no, id, name, children }) {
  return (
    <section className="blk" id={id}>
      <div className="wrap">
        <div className="bh">
          <span>{no}</span>
          <h2>{name}</h2>
        </div>
        <div className="bb">{children}</div>
      </div>
    </section>
  );
}

function Photo({ image }) {
  const t = useT();
  if (!image?.url) return null;
  return (
    <figure className="pic">
      {/* eslint-disable-next-line @next/next/no-img-element -- 관리자 사진(외부 주소 포함)을 그대로 쓴다 */}
      <img src={image.url} alt={t(image.alt)} loading="lazy" />
    </figure>
  );
}

function SectionNav() {
  const { hash } = useRoute();
  const [active, setActive] = useState("about");
  const routeTarget = NAV.some((n) => n.t === hash) ? hash : "about";
  const [lastRouteTarget, setLastRouteTarget] = useState(routeTarget);

  // 메뉴로 이동하면 바로 그 항목을 켠다
  if (lastRouteTarget !== routeTarget) {
    setLastRouteTarget(routeTarget);
    setActive(routeTarget);
  }

  // 스크롤 위치에 맞춰 현재 항목을 켠다 (헤더 80 + 섹션 메뉴 56 + 여유 40)
  useEffect(() => {
    function update() {
      const marker = scrollY + 80 + 56 + 40;
      let cur = NAV[0].t;
      let top = -1e9;
      NAV.forEach((n) => {
        const el = document.getElementById(n.t);
        if (!el) return;
        const t = el.getBoundingClientRect().top + scrollY;
        if (t <= marker && t > top) {
          top = t;
          cur = n.t;
        }
      });
      setActive(cur);
    }
    addEventListener("scroll", update, { passive: true });
    addEventListener("resize", update);
    return () => {
      removeEventListener("scroll", update);
      removeEventListener("resize", update);
    };
  }, []);

  return (
    <div className="sn">
      <div className="wrap">
        {NAV.map((n) => (
          <NavLink
            key={n.t}
            className={n.t === active ? "on" : undefined}
            data-t={n.t}
            href={n.href}
            aria-current={n.t === active ? "location" : undefined}
          >
            <L ko={n.ko} en={n.en} />
          </NavLink>
        ))}
      </div>
    </div>
  );
}

export default function CompanyPage({ sections, history, partners, contactCta }) {
  const t = useT();
  const hero = sections["page-hero"];
  const about = sections.about;
  const vision = sections.vision;
  const historyHead = sections.history;
  const process = sections.process;
  const photos = sections["photo-band"]?.items ?? [];
  const core = sections["core-business"];
  const partnerHead = sections.partners;
  const navName = (k) => {
    const n = NAV.find((x) => x.t === k);
    return <L ko={n.ko} en={n.en} />;
  };
  // 비어 있는 섹션은 건너뛰고 번호를 이어서 매긴다
  let no = 0;
  const next = () => String(++no).padStart(2, "0");

  return (
    <div id="pg-company" className="pg">
      {hero && (
        <section className="ph">
          <div className="wrap">
            <div className="crumb">
              <NavLink href="/">
                <L ko="홈" en="Home" />
              </NavLink>
              <span>/</span>
              <span>
                <L ko="회사소개" en="Company" />
              </span>
              <span>/</span>
              <span>{t(hero.title)}</span>
            </div>
            <div className="ph-txt">
              <span className="ph-k">Company</span>
              <h1>{t(hero.title)}</h1>
              {hero.lead && <p>{t(hero.lead)}</p>}
              <NavLink className="ph-cta" href="/#contact">
                <L ko="문의하기" en="Contact Us" />
                <svg viewBox="0 0 8 14" aria-hidden="true">
                  <path d="M1 1l6 6-6 6" />
                </svg>
              </NavLink>
            </div>
          </div>
          <div
            className="ph-img"
            style={{ "--future-hero-image": `url(${JSON.stringify(hero.image?.url ?? asset("/assets/images/home/v16/sub-company.jpg"))})` }}
          />
        </section>
      )}
      <SectionNav />

      {about && (
        <Block no={next()} id="about" name={navName("about")}>
          <p className="state">
            <Tx v={about.title} />
          </p>
          <dl className="facts">
            {(about.items ?? []).map((item, i) => (
              <div key={i}>
                <Icon name={pick(FACT_ICONS, i)} />
                <dt>{t(item.label)}</dt>
                <dd>{t(item.value)}</dd>
              </div>
            ))}
          </dl>
        </Block>
      )}

      {vision && (
        <Block no={next()} id="vision" name={navName("vision")}>
          <p className="state">
            <Tx v={vision.title} />
          </p>
          <Photo image={photos[0]?.image} />
          <ul className="vals">
            {(vision.items ?? []).map((item, i) => (
              <li key={i}>
                <Icon name={pick(VALUE_ICONS, i)} />
                <b>{t(item.title)}</b>
                <span>{t(item.description)}</span>
              </li>
            ))}
          </ul>
        </Block>
      )}

      {historyHead && (
        <Block no={next()} id="history" name={<L ko="연혁" en="History" />}>
          <p className="sub">
            <Tx v={historyHead.title} />
          </p>
          <ol className="yrs">
            {history.map((h) => (
              <li key={h.id}>
                <span className="yy">{h.year}</span>
                <div>
                  <h3>{t(h.title)}</h3>
                  <ul>
                    {h.items.map((x, j) => (
                      <li key={j}>{t(x)}</li>
                    ))}
                  </ul>
                </div>
              </li>
            ))}
          </ol>
        </Block>
      )}

      {core && (
        <Block no={next()} id="core-business" name={navName("core-business")}>
          <Photo image={photos[1]?.image} />
          <ul className="biz">
            {(core.items ?? []).map((item, i) => (
              <li key={i}>
                <h3>
                  <Icon name={pick(CORE_ICONS, i)} />
                  <Tx v={item.title} />
                </h3>
                <div className="pts">
                  {(item.points ?? []).map((pt, j) => (
                    <span key={j}>{t(pt.title)}</span>
                  ))}
                </div>
              </li>
            ))}
          </ul>
          {process?.items?.length > 0 && (
            <div className="scope">
              <b>
                <L ko="수행 범위" en="Scope" />
              </b>
              <div>
                {process.items.map((item, i) => (
                  <span key={i}>
                    {i > 0 && <i aria-hidden="true">→</i>}
                    <Icon name={pick(STEP_ICONS, i)} />
                    {t(item.title)}
                  </span>
                ))}
              </div>
            </div>
          )}
        </Block>
      )}

      {partnerHead && partners.length > 0 && (
        <Block no={next()} name={<Tx v={partnerHead.title} />}>
          <ul className="orgs">
            {partners.map((p) => (
              <li key={p.id}>{t(p.name)}</li>
            ))}
          </ul>
        </Block>
      )}

      {contactCta && (
        <section className="cta4">
          <div className="wrap">
            <p>
              <RichText text={oneLine(t(contactCta.title))} />
            </p>
            <NavLink className="ph-cta" href={contactCta.cta.link}>
              <Tx v={contactCta.cta.label} />
              <svg viewBox="0 0 8 14" aria-hidden="true">
                <path d="M1 1l6 6-6 6" />
              </svg>
            </NavLink>
          </div>
        </section>
      )}
    </div>
  );
}
