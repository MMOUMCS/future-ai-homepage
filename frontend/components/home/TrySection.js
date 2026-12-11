"use client";

// 메인 최상단 체험 섹션 (시안 partials/home/01-try.html, js/home/try.js, try-pipeline-skip.js)
// 위쪽 문구는 관리자 편집(page_section home/hero), 체험 시나리오와 처리 과정은 코드에 고정한다.
import { Fragment, useEffect, useRef, useState } from "react";
import { Tx, useT } from "@/components/common/Lang";
import NavLink from "@/components/common/NavLink";

const PIPE = [
  { p: "FLUX", label: "데이터 수집" },
  { p: "ATLAS", label: "자산 정의 확인" },
  { p: "PRISM", label: "품질 점검" },
  { p: "RELAY", label: "변환·적재" },
  { p: "SCOUT", label: "근거 검색", ai: true },
  { p: "SAGE", label: "답변 초안", ai: true },
  { p: "PILOT", label: "LLM 운영 관리", ai: true },
  { p: "GATE", label: "API 게이트웨이", ai: true },
];

const SCENARIOS = [
  {
    name: "공공 SI · 규정 질의응답",
    q: "출장비 정산 시 증빙 제출 기한이 어떻게 되나요?",
    use: ["FLUX", "RELAY", "SCOUT", "SAGE", "PILOT", "GATE"],
    log: {
      FLUX: "승인된 규정·지침 문서를 수집합니다",
      RELAY: "문서를 조항 단위로 변환·적재합니다",
      SCOUT: "질문과 관련된 조항 후보를 찾습니다",
      SAGE: "찾은 조항을 근거로 답변 초안을 작성합니다",
      PILOT: "호출 기록과 응답 품질을 기록합니다",
      GATE: "API를 통해 업무 시스템에 답변 초안을 전달합니다",
    },
    out: "여비 규정에 따르면 출장 종료 후 정해진 기한 안에 증빙을 제출해야 합니다. 관련 조항과 예외 사항을 함께 정리했습니다. 담당자 검토 후 회신해 주세요.",
    refs: ["여비 규정 [예시]", "회계 처리 지침 [예시]"],
  },
  {
    name: "기업 SI · 사업장 데이터",
    q: "사업장별 월간 가동률 보고 데이터를 합쳐 줘",
    use: ["FLUX", "ATLAS", "PRISM", "RELAY"],
    log: {
      FLUX: "사업장별 원천 자료를 모읍니다",
      ATLAS: "지표 정의와 소유자를 확인합니다",
      PRISM: "누락과 코드 불일치를 점검합니다",
      RELAY: "처리 순서에 따라 통합 데이터를 적재합니다",
    },
    out: "사업장 자료를 같은 지표 정의로 맞춰 통합했습니다. 코드가 맞지 않는 예외 항목은 별도 목록으로 분리했으니 담당자가 확인한 뒤 보고에 사용하세요.",
    refs: ["지표 정의서 [예시]", "예외 목록 [예시]"],
  },
  {
    name: "통합 구축 · 전체 흐름",
    q: "신규 업무 문서로 질의응답 서비스를 구축하면 어떻게 처리되나요?",
    use: ["FLUX", "ATLAS", "PRISM", "RELAY", "SCOUT", "SAGE", "PILOT", "GATE"],
    log: {
      FLUX: "원천 문서와 업무 데이터를 수집합니다",
      ATLAS: "용어와 문서 정의를 자산으로 등록합니다",
      PRISM: "누락·중복 문서를 점검합니다",
      RELAY: "처리 순서와 실행 주기를 정해 적재합니다",
      SCOUT: "질문과 관련된 근거 구절을 찾습니다",
      SAGE: "근거를 바탕으로 답변 초안을 작성합니다",
      PILOT: "호출 기록과 응답 품질을 모니터링합니다",
      GATE: "API를 통해 업무 시스템에 안전하게 전달합니다",
    },
    out: "준비된 문서에서 근거를 찾아 답변 초안을 만들고, 호출 기록을 남기며 운영하고, API로 업무 시스템에 연결하는 전체 흐름입니다. 각 단계의 결과는 담당자가 확인한 뒤 다음 단계로 넘어갑니다.",
    refs: ["문서 정의서 [예시]", "호출 기록 [예시]"],
  },
];

const STEP_MS = 650;
const TYPE_MS = 18;
const idleStates = () => PIPE.map(() => ({ st: "", text: "대기" }));

function LogLine({ line }) {
  if (line.type === "q")
    return (
      <div className="n">
        <span className="m">&gt;</span> {line.text}
      </div>
    );
  if (line.type === "wait")
    return (
      <div className="n">
        <span className="m">{"// 담당자 검토 대기"}</span>
      </div>
    );
  return (
    <div className="n">
      <span className={line.ai ? "a" : "k"}>{line.p}</span>
      {line.text}
      {line.sample && (
        <>
          {" "}
          <span className="m">(예시)</span>
        </>
      )}
    </div>
  );
}

export default function TrySection({ hero }) {
  const t = useT();
  const [cur, setCur] = useState(0);
  const [question, setQuestion] = useState(SCENARIOS[0].q);
  const [busy, setBusy] = useState(false);
  const [pipe, setPipe] = useState(idleStates);
  const [lines, setLines] = useState([]);
  const [outOn, setOutOn] = useState(false);
  const [outText, setOutText] = useState("");
  const [refs, setRefs] = useState([]);
  const timers = useRef([]);
  const busyRef = useRef(false);
  const autoRan = useRef(false);
  const consoleRef = useRef(null);
  const logRef = useRef(null);
  const runRef = useRef(null);

  // 로그가 늘면 맨 아래로
  useEffect(() => {
    if (logRef.current) logRef.current.scrollTop = logRef.current.scrollHeight;
  }, [lines]);

  function reduceMotion() {
    return window.matchMedia && matchMedia("(prefers-reduced-motion:reduce)").matches;
  }

  function stop() {
    timers.current.forEach(clearTimeout);
    timers.current = [];
    busyRef.current = false;
    setBusy(false);
  }

  function run(k, typed) {
    if (busyRef.current) return;
    busyRef.current = true;
    setBusy(true);
    const reduce = reduceMotion();
    const later = (fn, ms) => timers.current.push(setTimeout(fn, reduce ? 0 : ms));
    const s = SCENARIOS[k];
    const q = (typed ?? "").trim() || s.q;
    const mark = (i, st, text) => setPipe((prev) => prev.map((x, j) => (j === i ? { st, text } : x)));

    setLines([{ type: "q", text: q }]);
    setOutOn(false);
    setOutText("");
    setRefs([]);
    setPipe(PIPE.map((x) => ({ st: "", text: s.use.includes(x.p) ? "대기" : "건너뜀" })));

    const order = PIPE.map((x, i) => ({ ...x, i })).filter((x) => s.use.includes(x.p));
    order.forEach((x, n) => {
      later(() => {
        if (n > 0) mark(order[n - 1].i, "done", "완료");
        mark(x.i, "run", "처리 중");
        setLines((prev) => [...prev, { type: "step", p: x.p, ai: !!x.ai, text: s.log[x.p], sample: n === 0 }]);
      }, (n + 1) * STEP_MS);
    });
    later(() => {
      mark(order[order.length - 1].i, "done", "완료");
      setOutOn(true);
      let i = 0;
      const tick = () => {
        i += 1;
        setOutText(s.out.slice(0, i));
        if (i < s.out.length && !reduce) {
          later(tick, TYPE_MS);
        } else {
          setOutText(s.out);
          setRefs(s.refs);
          setLines((prev) => [...prev, { type: "wait" }]);
          busyRef.current = false;
          setBusy(false);
        }
      };
      tick();
    }, (order.length + 1) * STEP_MS);
  }
  useEffect(() => {
    runRef.current = run;
  });

  // 화면에 들어오면 한 번 자동 실행
  useEffect(() => {
    const el = consoleRef.current;
    if (!el || autoRan.current) return undefined;
    const start = () => {
      autoRan.current = true;
      timers.current.push(setTimeout(() => runRef.current(0), reduceMotion() ? 0 : 500));
    };
    if (!("IntersectionObserver" in window)) {
      start();
      return undefined;
    }
    const io = new IntersectionObserver(
      (es) => {
        if (es[0].isIntersecting) {
          io.disconnect();
          start();
        }
      },
      { threshold: 0.4 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  // 화면을 떠나면 진행 중인 체험을 멈춘다
  useEffect(() => () => stop(), []);

  function pick(k) {
    stop();
    setCur(k);
    setQuestion(SCENARIOS[k].q);
    run(k, SCENARIOS[k].q);
  }

  return (
    <section
      className="tryhero"
      id="try"
      data-s=""
      // 관리자에서 배경 이미지를 넣으면 기본 배경 대신 쓴다 (서브 화면 상단과 같은 방식)
      style={hero.image ? { "--future-hero-image": `url(${JSON.stringify(hero.image.url)})` } : undefined}
    >
      <div className="wrap">
        <span className="pill">
          <b>FUTURE AI SUITE</b> {t(hero.eyebrow)}
        </span>
        <h1>
          <Tx v={hero.title} />
        </h1>
        <p className="lead">{t(hero.lead)}</p>
        <div className="acts">
          <NavLink href={hero.cta.link} className="btn btn-c">
            {t(hero.cta.label)}
          </NavLink>
          <NavLink href="#suite" className="btn btn-g">
            제품 8종 보기
          </NavLink>
        </div>

        <div className="console" id="console" ref={consoleRef}>
          <div className="c-top">
            <i />
            <i />
            <i />
            <span>FUTURE AI SUITE · 처리 과정 체험</span>
            <em>예시 데이터</em>
          </div>
          <div className="c-body">
            <div className="c-left">
              <label htmlFor="qin">시나리오 선택</label>
              <div className="scen" id="scen">
                {SCENARIOS.map((s, k) => (
                  <button key={s.name} type="button" aria-pressed={k === cur} data-k={k} onClick={() => pick(k)}>
                    {s.name}
                  </button>
                ))}
              </div>
              <form
                className="ask"
                id="ask"
                onSubmit={(e) => {
                  e.preventDefault();
                  run(cur, question);
                }}
              >
                <input
                  id="qin"
                  autoComplete="off"
                  aria-label="질문 입력"
                  value={question}
                  onChange={(e) => setQuestion(e.target.value)}
                />
                <button type="submit" disabled={busy}>
                  실행
                </button>
              </form>
              <ol className="pipe" id="pipe">
                {PIPE.map((x, i) => (
                  <li
                    key={x.p}
                    data-p={x.p}
                    className={[x.ai && "ai", pipe[i].st].filter(Boolean).join(" ") || undefined}
                    data-st={pipe[i].text === "건너뜀" ? "skip" : ""}
                  >
                    <b>{x.p}</b>
                    <span>{x.label}</span>
                    <i>{pipe[i].text}</i>
                  </li>
                ))}
              </ol>
            </div>
            <div className="c-right">
              <div className="log" id="log" aria-live="polite" ref={logRef}>
                {lines.map((line, i) => (
                  <Fragment key={i}>
                    <LogLine line={line} />
                  </Fragment>
                ))}
              </div>
              <div className={outOn ? "out on" : "out"} id="out">
                <h4>SAGE · 답변 초안</h4>
                <p id="otext">{outText}</p>
                <div className="refs" id="orefs">
                  {refs.map((r) => (
                    <span key={r}>{`근거 · ${r}`}</span>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
        <p className="c-note">
          ※ 제품 역할을 설명하기 위한 체험 화면입니다. 문서명·건수·답변은 모두 예시이며 실제 결과가 아닙니다. 입력한
          질문과 관계없이 선택한 시나리오의 예시 처리 과정이 표시됩니다.
        </p>
      </div>
      <div className="t-fade" aria-hidden="true" />
    </section>
  );
}
