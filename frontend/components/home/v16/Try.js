"use client";

// 시안 2 v16 LIVE DEMO: 질문을 직접 입력(또는 추천 질문을 누름)하면 질문 유형을 스스로 판단하고
// FLUX → GATE 8단계를 차례로 보여 준 뒤 근거가 붙은 예시 답변을 보여 준다. 시연용 고정 답변이며 모델을 호출하지 않는다.
// 처음 화면에 들어오면 예시 질문을 한 글자씩 입력해 한 번 자동으로 시연한다.
import { useEffect, useRef, useState } from "react";
import { useLang } from "@/components/common/Lang";
import { useReveal } from "@/components/home/v2/useReveal";
import { Head } from "./common";
import { ORDER, SCENARIOS, pickScenario, stepMs } from "./demo";

const IDLE_LOG = [
  "질문을 입력하고 질문하기를 누르면 처리 과정이 순서대로 표시됩니다.",
  "Type a question and press Ask to see each step.",
];
const STATE = {
  idle: ["대기", "Ready"],
  run: ["처리 중", "Running"],
  done: ["완료", "Done"],
};

export default function TryV16({ section }) {
  const { lang } = useLang();
  const en = lang === "en";
  const ref = useRef(null);
  const box = useRef(null);
  const input = useRef(null);
  const runId = useRef(0);
  const typed = useRef(false);
  const ran = useRef(false);
  const [q, setQ] = useState("");
  const [state, setState] = useState("idle");
  const [steps, setSteps] = useState(() => ORDER.map(() => ""));
  const [log, setLog] = useState({ n: 0, label: "", html: "" });
  const [answer, setAnswer] = useState(null);
  useReveal(ref);

  const reduce = () => matchMedia("(prefers-reduced-motion: reduce)").matches;
  const wait = (ms) => new Promise((r) => setTimeout(r, reduce() ? 0 : ms));

  async function run(text) {
    const id = ++runId.current;
    ran.current = true;
    const live = () => id === runId.current;
    const kind = pickScenario(text);
    const sc = SCENARIOS[kind];
    const say = (label, html) => setLog((l) => ({ n: l.n + 1, label, html }));
    setState("run");
    setAnswer(null);
    setSteps(ORDER.map(() => ""));
    say(
      en ? "Analysis" : "질문 분석",
      en
        ? `Question type: ${sc.type[1]}`
        : `질문 유형을 ‘${sc.type[0]}’(으)로 판단했습니다`,
    );
    await wait(700);
    let total = 0;
    for (let i = 0; i < ORDER.length; i++) {
      if (!live()) return;
      setSteps((s) => s.map((v, j) => (j === i ? "run" : v)));
      say(ORDER[i][0], sc.log[i]);
      const ms = stepMs();
      await wait(ms);
      total += ms;
      if (!live()) return;
      setSteps((s) => s.map((v, j) => (j === i ? "done" : v)));
    }
    say("", `8단계 처리 완료 · ${(total / 1000).toFixed(1)}초`);
    for (let i = 0; i <= sc.a.length; i += 2) {
      if (!live()) return;
      setAnswer({ text: sc.a.slice(0, i), typing: true, sc });
      await wait(16);
    }
    if (!live()) return;
    setAnswer({ text: sc.a, typing: false, sc });
    setState("done");
  }

  function onSubmit(e) {
    e.preventDefault();
    const text = q.trim();
    if (state === "run") return;
    if (!text) {
      input.current?.focus();
      return;
    }
    run(text);
  }

  function ask(text) {
    if (state === "run") return;
    typed.current = true;
    setQ(text);
    run(text);
  }

  // 처음 화면에 들어오면 한 번 자동 시연 (사용자가 먼저 입력했으면 하지 않는다)
  useEffect(() => {
    const el = box.current;
    if (!el) return undefined;
    const runs = runId;
    let stop = false;
    const io = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting) return;
        io.disconnect();
        setTimeout(async () => {
          if (stop || typed.current || ran.current) return;
          const text = SCENARIOS.qa.q;
          for (let i = 1; i <= text.length; i++) {
            if (stop || typed.current) return;
            setQ(text.slice(0, i));
            await new Promise((r) => setTimeout(r, 45));
          }
          if (!stop && !typed.current && !ran.current) run(text);
        }, 600);
      },
      { threshold: 0.4 },
    );
    io.observe(el);
    return () => {
      stop = true;
      io.disconnect();
      runs.current++; // 화면을 떠나면 재생 중인 시연을 멈춘다
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps -- 처음 한 번만
  }, []);

  const doneCount = steps.filter((s) => s === "done").length;

  return (
    <section className="v16-try" id="demo" ref={ref}>
      <div className="wrap">
        <Head section={section} />
        <div
          className="v16-dm rv"
          ref={box}
          aria-label={en ? "AI pipeline demo" : "AI 처리 과정 체험"}
        >
          <form className="v16-dm-ask" onSubmit={onSubmit} autoComplete="off">
            <div className="v16-dm-in">
              <input
                ref={input}
                value={q}
                onChange={(e) => {
                  typed.current = true;
                  setQ(e.target.value);
                }}
                maxLength={200}
                aria-label={en ? "Question" : "질문 입력"}
                placeholder={
                  en
                    ? "Ask anything about your work"
                    : "업무에 관해 궁금한 것을 물어보세요"
                }
              />
              <button type="submit" disabled={state === "run"}>
                {en ? "Ask" : "질문하기"} <span aria-hidden="true">→</span>
              </button>
            </div>
            <div className="v16-dm-sug">
              <span>{en ? "Try asking" : "이런 질문을 해 보세요"}</span>
              {Object.values(SCENARIOS).map((s) => (
                <button
                  type="button"
                  key={s.q}
                  disabled={state === "run"}
                  onClick={() => ask(s.q)}
                >
                  {s.q}
                </button>
              ))}
            </div>
          </form>
          <ol className="v16-dm-steps">
            {ORDER.map(([k, ko, enName], i) => (
              <li key={k} className={steps[i]}>
                <span className="s">{String(i + 1).padStart(2, "0")}</span>
                <b>{k}</b>
                <small>{en ? enName : ko}</small>
              </li>
            ))}
          </ol>
          <div className="v16-dm-track">
            <i style={{ width: `${(doneCount / ORDER.length) * 100}%` }} />
          </div>
          <div className="v16-dm-log">
            <span className={`v16-dm-state ${state}`}>
              <i />
              {en ? STATE[state][1] : STATE[state][0]}
            </span>
            {log.n === 0 ? (
              <p>{en ? IDLE_LOG[1] : IDLE_LOG[0]}</p>
            ) : (
              <p className="in" key={log.n}>
                {log.label && <em>{log.label}</em>}
                {/* 고정 시연 문구(demo.js)만 넣는다. 사용자가 입력한 글은 넣지 않는다 */}
                <span dangerouslySetInnerHTML={{ __html: log.html }} />
              </p>
            )}
          </div>
          {answer && (
            <div className="v16-dm-ans">
              <div className="v16-dm-a">
                <b>
                  {en
                    ? `Answer · ${answer.sc.src.length} sources`
                    : `답변 · 근거 ${answer.sc.src.length}건`}
                </b>
                <p className={answer.typing ? "typing" : ""}>{answer.text}</p>
              </div>
              <div className="v16-dm-src">
                <span>{en ? "Sources" : "출처"}</span>
                {!answer.typing && (
                  <ul>
                    {answer.sc.src.map(([title, desc]) => (
                      <li key={desc}>
                        <b>{title}</b>
                        <span>{desc}</span>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </div>
          )}
          <small className="v16-dm-note">
            {en
              ? "Sample answers for demonstration; no live model is called."
              : "시연용 예시 답변이며 실제 모델을 호출하지 않습니다."}
          </small>
        </div>
      </div>
    </section>
  );
}
