"use client";

// 메인 보안·운영(08-security), 수행 절차(09-process) 섹션. 아이콘은 순서대로 코드에 고정한다.
import { Tx, useT } from "@/components/common/Lang";

const DELAY = ["", " d1", " d2", " d3"];
const SECURITY_ICONS = ["shield", "lock", "swap", "gear"];
const PROCESS_ICONS = ["plan", "build", "gear", "up"];

function SectionHead({ section }) {
  const t = useT();
  return (
    <div className="sh rv in">
      <div className="lab">{t(section.eyebrow)}</div>
      <h2>
        <Tx v={section.title} />
      </h2>
      <p>
        <Tx v={section.lead} />
      </p>
    </div>
  );
}

export function SecuritySection({ section }) {
  return (
    <section className="sec dark" id="security" data-s="">
      <div className="wrap">
        <SectionHead section={section} />
        <div className="sg">
          {(section.items ?? []).map((item, i) => (
            <div className={`sc rv${DELAY[i] ?? ""} in`} key={i}>
              <svg className="i">
                <use href={`#${SECURITY_ICONS[i] ?? "shield"}`} />
              </svg>
              <h3>
                <Tx v={item.title} />
              </h3>
              <p>
                <Tx v={item.description} />
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

export function ProcessSection({ section }) {
  const t = useT();
  return (
    <section className="sec" id="process" data-s="">
      <div className="wrap">
        <SectionHead section={section} />
        <div className="steps">
          {(section.items ?? []).map((item, i) => (
            <div className={`st rv${DELAY[i] ?? ""} in`} key={i}>
              <div className="c">
                <svg className="i">
                  <use href={`#${PROCESS_ICONS[i] ?? "gear"}`} />
                </svg>
              </div>
              <small>{t(item.label)}</small>
              <h3>
                <Tx v={item.title} />
              </h3>
              <p>
                <Tx v={item.description} />
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
