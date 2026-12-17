"use client";

// 구축사례 화면 (시안 2 · 구축사례 리디자인). 시안 원본: project-files/drafts/case-v2.
// 분류는 GET /api/public/case-categories, 사례는 GET /api/public/cases 값이다. 스타일은 styles/sub/21-case.shadow.css (.cs 안에서만).
// 실적 한눈에: 현황 숫자 → 부문 바로가기 → 전체 실적 카드(부문 필터) / 주요 프로젝트: 로고 + 사업 정보 / 부문: 로고·사업명·기간 한 줄 목록(연도 필터)
import { useState } from "react";
import { useT } from "@/components/common/Lang";
import NavLink from "@/components/common/NavLink";
import { CASE_SLUG } from "./subConfig";
import { asset } from "@/lib/demo";

/* eslint-disable @next/next/no-img-element -- 관리자가 올린 발주기관 로고를 원본 비율 그대로 보여 준다 */

const MAJOR_ORDER = ["genai", "aidata", "ax", "si"];
const NOTE = "시안용 예시 데이터입니다. 실제 사업명과 발주기관으로 교체해 주세요.";
/** 하위 탭 순서 (page.js 와 같다): 다음 화면 링크에 쓴다 */
const VIEW_ORDER = ["glance", "major", "si", "genai", "data", "ax"];
const VIEW_LABEL = { glance: "실적 한눈에", major: "주요 프로젝트" };

/** 발주기관 로고. 없으면 자리 표시 */
function Logo({ c, className, placeholder }) {
  const t = useT();
  if (c.image?.url) {
    return (
      <div className={`${className} has`}>
        <img src={asset(c.image.url)} alt={t(c.image.alt) || t(c.client) || "발주기관 로고"} />
      </div>
    );
  }
  return <div className={className}>{placeholder}</div>;
}

/** 필터 단추 줄. value 가 "" 이면 전체 */
function Filter({ options, value, onChange }) {
  return (
    <div className="fl">
      {[["", "전체"], ...options].map(([v, label]) => (
        <button key={v || "all"} type="button" className={v === value ? "on" : undefined} onClick={() => onChange(v)}>
          {label}
        </button>
      ))}
    </div>
  );
}

function Head({ title, count, first }) {
  return (
    <div className={first ? "hd2 rv" : "hd2 rv mt"}>
      <h2>{title}</h2>
      {count != null && (
        <p className="cnt">
          총 <b>{count}</b>건
        </p>
      )}
    </div>
  );
}

function Glance({ categories, cases }) {
  const t = useT();
  const [cat, setCat] = useState("");
  const of = (code) => cases.filter((c) => c.categoryCode === code);
  const years = cases.map((c) => c.year);
  const products = new Set(cases.flatMap((c) => c.solutions.map((s) => s.slug)));
  const stats = [
    ["누적 사업실적", cases.length, "건"],
    ["사업 부문", categories.length, "개"],
    ["적용 자사 제품", products.size, "종"],
    ["수행 기간", years.length ? `${Math.min(...years)}~${Math.max(...years)}` : "-", ""],
  ];
  const list = cat ? of(cat) : cases;

  return (
    <>
      <div className="stts rv">
        {stats.map(([label, value, unit]) => (
          <div className="stt" key={label}>
            <span>{label}</span>
            <b>
              {value}
              {unit && <small>{unit}</small>}
            </b>
          </div>
        ))}
      </div>

      <Head title="부문별 실적" />
      <div className="c4-grid rv">
        {categories.map((c) => (
          <NavLink className="ck" href={`/case/${CASE_SLUG[c.code]}`} key={c.code}>
            <h3>{t(c.name)}</h3>
            <p>{t(c.description)}</p>
            <div className="ck-b">
              <strong>
                {of(c.code).length}
                <small>건</small>
              </strong>
              <span>바로가기 →</span>
            </div>
          </NavLink>
        ))}
      </div>

      <Head title="전체 사업실적" count={list.length} />
      <Filter options={categories.map((c) => [c.code, t(c.name)])} value={cat} onChange={setCat} />
      <div className="cgrid">
        {list.map((c) => {
          const category = categories.find((x) => x.code === c.categoryCode);
          return (
            <article className="cr" key={c.id}>
              <Logo c={c} className="cr-logo" placeholder={<span>발주기관 로고</span>} />
              <div className="cr-body">
                <div className="cr-meta">
                  <b>{c.year}</b>
                  {category && <span>{t(category.name)}</span>}
                  {c.major && <span className="mj-b">주요</span>}
                </div>
                <h3>{t(c.title)}</h3>
                <p>{t(c.summary)}</p>
                <span className="cr-cl">{t(c.client) || "발주기관명"}</span>
              </div>
            </article>
          );
        })}
      </div>
      <p className="cs-note">{NOTE}</p>
    </>
  );
}

function Major({ categories, cases }) {
  const t = useT();
  const byCode = Object.fromEntries(categories.map((c) => [c.code, c]));
  const rank = (code) => (MAJOR_ORDER.includes(code) ? MAJOR_ORDER.indexOf(code) : MAJOR_ORDER.length);
  const list = cases.filter((c) => c.major).sort((a, b) => rank(a.categoryCode) - rank(b.categoryCode) || b.year - a.year);
  const pending = <i>입력 예정</i>;

  return (
    <>
      <Head title="주요 프로젝트" count={list.length} first />
      <div>
        {list.map((c) => {
          const catName = byCode[c.categoryCode] ? t(byCode[c.categoryCode].name) : "";
          const info = [
            ["발주기관", t(c.client)],
            ["사업 기간", t(c.period)],
            ["분야", t(c.field) || catName],
          ];
          return (
            <article className="mp rv" key={c.id}>
              <Logo
                c={c}
                className="mp-logo"
                placeholder={
                  <>
                    발주기관
                    <br />
                    로고
                  </>
                }
              />
              <div>
                <div className="mp-meta">
                  <span>{catName}</span>
                  <span className="mp-yr">{c.year}</span>
                </div>
                <h3>{t(c.title)}</h3>
                <p>{t(c.summary)}</p>
                <dl>
                  {info.map(([k, v]) => (
                    <div key={k}>
                      <dt>{k}</dt>
                      <dd>{v || pending}</dd>
                    </div>
                  ))}
                </dl>
              </div>
            </article>
          );
        })}
      </div>
      <p className="cs-note">시안용 예시 데이터입니다. 발주기관·사업 기간은 관리자에서 입력하면 표시됩니다.</p>
    </>
  );
}

function CategoryList({ cases }) {
  const t = useT();
  const [year, setYear] = useState("");
  const years = [...new Set(cases.map((c) => c.year))].sort((a, b) => b - a);
  const list = cases.filter((c) => !year || String(c.year) === year);
  return (
    <>
      <Head title="사업실적" count={list.length} first />
      <Filter options={years.map((y) => [String(y), String(y)])} value={year} onChange={setYear} />
      <ul className="slist">
        {list.map((c) => (
          <li className="cr" key={c.id}>
            <Logo c={c} className="sl-logo" placeholder="로고" />
            <div className="sl-name">
              <b>
                {t(c.title)}
                {c.major && <span className="mj-b">주요</span>}
              </b>
              <span>{t(c.summary)}</span>
            </div>
            <div className="sl-per">
              {t(c.period) || (
                <>
                  {c.year}
                  <i>기간 입력 예정</i>
                </>
              )}
            </div>
          </li>
        ))}
      </ul>
      <p className="cs-note">{NOTE}</p>
    </>
  );
}

/** 다음 화면 · 도입 상담 */
function Next({ view, categories }) {
  const t = useT();
  const i = VIEW_ORDER.indexOf(view);
  const nextView = i >= 0 && i < VIEW_ORDER.length - 1 ? VIEW_ORDER[i + 1] : "glance";
  const code = Object.keys(CASE_SLUG).find((k) => CASE_SLUG[k] === nextView);
  const category = categories.find((c) => c.code === code);
  const label = VIEW_LABEL[nextView] ?? (category ? t(category.name) : nextView);
  return (
    <section className="next">
      <div className="wrap">
        <NavLink className="nx" href={`/case/${nextView}`}>
          <span className="eb">{nextView === "glance" ? "Back" : "Next"}</span>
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

/**
 * @param {object} props
 * @param {"glance"|"major"|"si"|"genai"|"data"|"ax"} props.view
 * @param {object[]} props.categories
 * @param {object[]} props.cases 화면에 필요한 사례 (분류 화면은 그 분류만)
 */
export default function CaseView({ view, categories, cases }) {
  let body;
  if (view === "glance") body = <Glance categories={categories} cases={cases} />;
  else if (view === "major") body = <Major categories={categories} cases={cases} />;
  else body = <CategoryList cases={cases} />;
  return (
    <div className="cs">
      <section className="sec">
        <div className="wrap">{body}</div>
      </section>
      <Next view={view} categories={categories} />
    </div>
  );
}
