"use client";

// 메인 제품군 소개: 제품 탭과 예시 화면 (시안 partials/home/04-suite.html, main.js 의 P·VIS)
// 제목 문구는 관리자 편집(page_section home/suite), 제품별 예시 화면과 흐름 그림은 코드에 고정한다.
import { useState } from "react";
import { L, Tx, useLang, useT } from "@/components/common/Lang";
import NavLink from "@/components/common/NavLink";

// [이름, 탭 아이콘, 분류, 제목, 설명, 기능, 예시 수치]. 각 문구는 [한국어, 영어]
const PRODUCTS = [
  ["FLUX", "box", ["수집·전처리", "Collect · Preprocess"], ["원천 문서를 AI가 읽을 수 있는 데이터로", "Turning source documents into AI-ready data"], ["다양한 형식의 문서와 데이터를 수집하고 정제합니다.", "Collects and cleanses documents and data in many formats."], [["문서·데이터 수집 자동화", "Automated document and data collection"], ["정제·전처리 파이프라인", "Cleansing and preprocessing pipeline"], ["원천 시스템 연계", "Source-system integration"]], [["수집 문서|Documents", "1,240"], ["정제 완료|Cleansed", "98%"], ["오류 제외|Excluded", "12"]]],
  ["ATLAS", "db", ["메타·기준 관리", "Metadata · Standards"], ["데이터의 기준을 한곳에서 관리", "One place to manage your data standards"], ["용어·메타데이터·표준 기준을 체계적으로 관리합니다.", "Systematically manages terms, metadata and standards."], [["표준 용어·메타 관리", "Standard terms and metadata"], ["데이터 계보 추적", "Data lineage tracking"], ["변경 이력 관리", "Change history"]], [["표준 용어|Terms", "3,580"], ["메타 항목|Metadata items", "12,400"], ["변경 이력|History", "Latest"]]],
  ["PRISM", "chart", ["데이터 품질", "Data Quality"], ["품질을 보고, 문제를 먼저 찾습니다", "See quality. Catch problems first."], ["데이터 품질을 점검하고 오류를 조기에 발견합니다.", "Checks data quality and detects errors early."], [["품질 규칙 정의·점검", "Quality rule definition and checks"], ["오류 탐지·리포트", "Error detection and reports"], ["품질 추이 모니터링", "Quality trend monitoring"]], [["품질 점수|Quality score", "87"], ["점검 규칙|Rules", "64"], ["탐지 오류|Errors found", "412"]]],
  ["RELAY", "net", ["데이터 연계", "Data Integration"], ["흩어진 시스템을 하나의 흐름으로", "Scattered systems, one flow"], ["이기종 시스템의 데이터를 안정적으로 연결합니다.", "Reliably connects data across heterogeneous systems."], [["이기종 시스템 연계", "Heterogeneous system integration"], ["배치·실시간 처리", "Batch and real-time processing"], ["연계 상태 모니터링", "Integration status monitoring"]], [["연계 시스템|Systems", "18"], ["처리 상태|Status", "OK"], ["지연|Delays", "0"]]],
  ["SCOUT", "search", ["근거 검색", "Evidence Search"], ["필요한 업무 근거를 찾아 답변의 기반으로", "Finding the evidence behind every answer"], ["내부 문서에서 근거를 찾고 출처와 함께 제시합니다.", "Finds evidence in internal documents and cites the source."], [["문서 기반 검색(RAG)", "Document-based retrieval (RAG)"], ["근거 출처 표시", "Source citation"], ["문서 접근 권한 연계", "Document permission integration"]], [["검색 결과|Results", "3"], ["출처|Sources", "Cited"], ["권한|Permissions", "Linked"]]],
  ["SAGE", "spark", ["답변 생성", "Answer Generation"], ["근거에 기반한 답변 초안을 만듭니다", "Evidence-based answer drafts"], ["검색된 근거로 생성형 AI 답변을 만들고 담당자 검토를 지원합니다.", "Generates answers from retrieved evidence and supports staff review."], [["근거 기반 답변 생성", "Evidence-based answer generation"], ["답변 초안·요약", "Drafts and summaries"], ["담당자 검토 흐름", "Staff review workflow"]], [["답변 상태|Status", "Draft"], ["근거 문서|Evidence docs", "3"], ["검토|Review", "Pending"]]],
];
const INITIAL = 4; // 시안 첫 화면은 SCOUT

const FLOW = [
  ["doc", ["원천 문서", "Source Docs"], ["규정·지침", "Rules · Guidelines"]],
  ["box", "FLUX", ["수집·전처리", "Collect · Preprocess"]],
  ["net", "RELAY", ["데이터 연계", "Integration"]],
  ["search", "SCOUT", ["근거 검색", "Evidence Search"]],
  ["spark", "SAGE", ["답변 생성", "Answer Generation"]],
  ["user", ["담당자 검토", "Staff Review"], ["최종 확인", "Final check"]],
];

const Sv = ({ n }) => (
  <svg>
    <use href={`#ax-${n}`} />
  </svg>
);
const Ic = ({ n, c = "" }) => (
  <span className={`mi ${c}`}>
    <Sv n={n} />
  </span>
);
function Srow({ i, n, w, tag, c = "" }) {
  return (
    <div className="mr">
      <Ic n={i} />
      <div className="mg">
        <div className="mn">{n}</div>
        <span className="mb">
          <span className="mf" style={{ "--w": `${w}%` }} />
        </span>
      </div>
      <span className={`mtag ${c}`}>{tag}</span>
    </div>
  );
}
function Erow({ n, tag, c }) {
  return (
    <div className="mr">
      <Ic n="warn" c={c === "er" ? "er" : "wn"} />
      <div className="mg mn">{n}</div>
      <span className={`mtag ${c}`}>{tag}</span>
    </div>
  );
}
function Pnode({ i, t }) {
  return (
    <div className="mnode">
      <Ic n={i} c="ok c" />
      {t}
    </div>
  );
}

/** 제품별 예시 화면 (원본 VIS) */
function Visual({ name, T }) {
  switch (name) {
    case "FLUX":
      return (
        <>
          <Srow i="folder" n={T("공유 폴더", "Shared folder")} w={100} tag={T("520건", "520")} />
          <Srow i="db" n={T("업무 DB", "Business DB")} w={92} tag={T("480건", "480")} />
          <Srow i="doc" n={T("규정 문서함", "Rules archive")} w={46} tag={T("240건", "240")} />
        </>
      );
    case "ATLAS":
      return (
        <>
          <div className="msr">
            <Sv n="search" />
            {T("표준 용어 검색", "Search standard terms")}
          </div>
          <div className="mc">
            <div className="mr">
              <Ic n="db" />
              <div className="mg">
                <div className="mn">{T("계약금액", "Contract amount")}</div>
                <div className="ms">{T("표준 용어 · 재무팀", "Standard term · Finance")}</div>
              </div>
              <span className="mtag ok">{T("승인", "Approved")}</span>
            </div>
            <div className="mlin">
              <span className="mtag s">{T("원천 DB", "Source DB")}</span>›<span className="mtag s">{T("정제 테이블", "Clean table")}</span>›
              <span className="mtag s">{T("보고서", "Report")}</span>
            </div>
          </div>
        </>
      );
    case "PRISM":
      return (
        <>
          <div className="md">
            <svg viewBox="0 0 42 42">
              <circle cx="21" cy="21" r="15.9" style={{ stroke: "var(--line)" }} />
              <circle cx="21" cy="21" r="15.9" style={{ stroke: "var(--blue)" }} strokeDasharray="87 13" transform="rotate(-90 21 21)" />
            </svg>
            <div>
              <b>87</b>
              <span className="ms">{T("품질 점수", "Quality score")}</span>
            </div>
          </div>
          <Erow n={T("중복 데이터", "Duplicates")} tag={T("168건", "168")} c="er" />
          <Erow n={T("누락 값", "Missing values")} tag={T("154건", "154")} c="wn" />
          <Erow n={T("형식 오류", "Format errors")} tag={T("90건", "90")} c="wn" />
        </>
      );
    case "RELAY":
      return (
        <>
          <div className="mp">
            <Pnode i="db" t="ERP" />
            <span className="mln" />
            <Pnode i="net" t="RELAY" />
            <span className="mln" />
            <Pnode i="box" t="DW" />
            <span className="mln" />
            <Pnode i="doc" t={T("문서함", "Docs")} />
          </div>
          <Srow i="box" n={T("배치 처리", "Batch")} w={100} tag={T("정상", "Normal")} c="ok" />
          <Srow i="net" n={T("실시간 처리", "Real-time")} w={100} tag={T("정상", "Normal")} c="ok" />
        </>
      );
    case "SCOUT":
      return (
        <>
          <div className="msr">
            <Sv n="search" />
            {T("휴가 신청 기준은?", "Leave request policy?")}
          </div>
          <Srow i="doc" n={T("인사규정 제12조", "HR Policy Art. 12")} w={94} tag={T("출처", "Source")} c="ok" />
          <Srow i="doc" n={T("복무지침 제7조", "Service Guide Art. 7")} w={81} tag={T("출처", "Source")} c="ok" />
          <Srow i="doc" n={T("휴가 신청 안내문", "Leave guide")} w={63} tag={T("출처", "Source")} c="ok" />
        </>
      );
    case "SAGE":
      return (
        <>
          <div className="mbub q">{T("휴가 신청 기준 알려줘", "What is the leave request policy?")}</div>
          <div className="mbub a">
            {T("인사규정 제12조에 따라 신청 기준을 정리한 초안입니다.", "A draft summarizing the policy under HR Policy Art. 12.")}
            <div className="mtags">
              <span className="mtag s">{T("인사규정 12조", "HR Art. 12")}</span>
              <span className="mtag s">{T("복무지침 7조", "Guide Art. 7")}</span>
              <span className="mact">
                <Sv n="send" />
                {T("검토 요청", "Request review")}
              </span>
            </div>
          </div>
        </>
      );
    default:
      return null;
  }
}

export default function SuiteSection({ section }) {
  const t = useT();
  const { lang } = useLang();
  const [cur, setCur] = useState(INITIAL);
  const g = (pair) => pair[lang === "ko" ? 0 : 1];
  const p = PRODUCTS[cur];

  return (
    <section className="sec soft" id="suite" data-s="">
      <div className="wrap">
        <svg width="0" height="0" style={{ position: "absolute" }} aria-hidden="true">
        <symbol id="ax-chk" viewBox="0 0 24 24"><path d="M20 6L9 17l-5-5" /></symbol>
        <symbol id="ax-doc" viewBox="0 0 24 24"><path d="M14 3H6a2 2 0 00-2 2v14a2 2 0 002 2h12a2 2 0 002-2V9z" /><path d="M14 3v6h6M8 13h8M8 17h5" /></symbol>
        <symbol id="ax-db" viewBox="0 0 24 24"><ellipse cx="12" cy="5" rx="8" ry="3" /><path d="M4 5v14c0 1.7 3.6 3 8 3s8-1.3 8-3V5M4 12c0 1.7 3.6 3 8 3s8-1.3 8-3" /></symbol>
        <symbol id="ax-search" viewBox="0 0 24 24"><circle cx="11" cy="11" r="7" /><path d="M21 21l-4.3-4.3" /></symbol>
        <symbol id="ax-box" viewBox="0 0 24 24"><path d="M21 8l-9-5-9 5v8l9 5 9-5z" /><path d="M3 8l9 5 9-5M12 13v8" /></symbol>
        <symbol id="ax-net" viewBox="0 0 24 24"><circle cx="12" cy="5" r="2" /><circle cx="5" cy="19" r="2" /><circle cx="19" cy="19" r="2" /><path d="M12 7v5M12 12l-6 5M12 12l6 5" /></symbol>
        <symbol id="ax-folder" viewBox="0 0 24 24"><path d="M3 7a2 2 0 012-2h4l2 2h8a2 2 0 012 2v8a2 2 0 01-2 2H5a2 2 0 01-2-2z" /></symbol>
        <symbol id="ax-warn" viewBox="0 0 24 24"><path d="M12 3l10 18H2z" /><path d="M12 10v5M12 18h.01" /></symbol>
        <symbol id="ax-send" viewBox="0 0 24 24"><path d="M22 2L11 13M22 2l-7 20-4-9-9-4z" /></symbol></svg>
        <div className="sh rv in">
          <div className="lab">{t(section.eyebrow)}</div>
          <h2>
            <Tx v={section.title} />
          </h2>
          <p>
            <Tx v={section.lead} />
          </p>
        </div>
        <div className="rv in">
          <div className="tabs" id="tabs">
            {PRODUCTS.map((x, i) => (
              <button key={x[0]} className={i === cur ? "tab on" : "tab"} onClick={() => setCur(i)}>
                <svg className="i">
                  <use href={`#${x[1]}`} />
                </svg>
                {x[0]}
              </button>
            ))}
          </div>
          <div className="panel">
            <div className="pl">
              <small id="pk">{`${p[0]} · ${g(p[2])}`}</small>
              <h3 id="pt">{g(p[3])}</h3>
              <p id="pd">{g(p[4])}</p>
              <ul id="pf">
                {p[5].map((x) => (
                  <li key={x[0]}>
                    <svg className="i">
                      <use href="#chk" />
                    </svg>
                    {g(x)}
                  </li>
                ))}
              </ul>
              <NavLink className="btn btn-p" href="#contact">
                <span>
                  <L ko="기술 소개서 · 데모 요청" en="Request Brochure / Demo" />
                </span>
                <svg className="i">
                  <use href="#arr" />
                </svg>
              </NavLink>
            </div>
            <div className="pr">
              <i
                className="pi"
                style={{
                  "--p": "url(https://images.unsplash.com/photo-1498050108023-c5249f4df085?q=80&w=1172&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=NHwxMjA3fDA%3D)",
                  "--f": "var(--sc-server)",
                }}
              />
              <div className="ui">
                <div className="hd">
                  <i />
                  <i />
                  <i />
                  <span id="uk">{p[0] + (lang === "ko" ? " · 예시 화면" : " · Sample screen")}</span>
                </div>
                {/* key 가 바뀌면 새로 그려져 등장 애니메이션이 다시 실행된다 (원본의 animation 재시작) */}
                <div id="ur" key={`${cur}-${lang}`}>
                  <Visual name={p[0]} T={t} />
                  <div className="mst">
                    {p[6].map((r) => (
                      <div className="mchip" key={r[0]}>
                        <b>{r[1]}</b>
                        <span>{r[0].split("|")[lang === "ko" ? 0 : 1]}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>
          <div className="flow">
            {FLOW.map(([icon, name, sub]) => (
              <div className="fn" key={icon}>
                <svg className="i">
                  <use href={`#${icon}`} />
                </svg>
                <b>{typeof name === "string" ? name : g(name)}</b>
                <small>{g(sub)}</small>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
