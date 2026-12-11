"use client";

// 메인 구축사례: 카드가 옆으로 계속 흐른다(CSS). 끊김 없이 이어지도록 목록을 두 번 그리고 두 번째는 화면 낭독기에서 숨긴다.
// (시안 partials/home/07-cases.html)
import { Fragment } from "react";
import { L, Tx, useT } from "@/components/common/Lang";

function CaseCard({ c, hidden }) {
  const t = useT();
  const progress = c.progress;
  return (
    <article className="cs" aria-hidden={hidden || undefined}>
      <div className="im">
        <i className="pi" style={{ "--p": `url(${c.image?.url ?? ""})`, "--f": `var(--sc-${c.scene ?? "gov"})` }} />
        <span>
          <svg className="i" style={{ fontSize: "26px" }}>
            <use href={`#${c.icon ?? "bldg"}`} />
          </svg>
          <b>{t(c.client)}</b>
        </span>
      </div>
      <div className="bd">
        <h3>{t(c.title)}</h3>
        <p>{t(c.summary)}</p>
        {c.period ? (
          <>
            <div className="tl">
              <span>
                <L ko="수행 기간" en="Duration" />
              </span>
              <b>{t(c.period)}</b>
            </div>
            {progress != null && (
              <div className="tb">
                <i style={{ "--w": `${progress}%` }} />
              </div>
            )}
          </>
        ) : (
          c.field && (
            <div className="tl">
              <span>
                <L ko="분야" en="Field" />
              </span>
              <b>{t(c.field)}</b>
            </div>
          )
        )}
      </div>
    </article>
  );
}

export default function CasesSection({ section, cases }) {
  const t = useT();
  return (
    <section className="sec" id="cases" data-s="">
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
        <div className="cmq rv in">
          <div className="ctrack">
            {[false, true].map((hidden) => (
              <Fragment key={String(hidden)}>
                {cases.map((c) => (
                  <CaseCard c={c} hidden={hidden} key={c.id} />
                ))}
              </Fragment>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
