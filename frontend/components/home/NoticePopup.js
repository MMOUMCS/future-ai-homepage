"use client";

// 메인 공지 팝업 (시안 partials/popup/notice-popup.html, js/popup/notice-popup.js)
// - 메인 첫 진입 0.7초 뒤에 열린다. 다른 화면으로 가면 닫히고, 다시 돌아와도 새로고침 전에는 열리지 않는다.
// - "오늘 하루 열지 않기"는 localStorage 의 future_pop_{id} 에 오늘 날짜를 적는다 (docs/api/openapi.yaml /popups).
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { useLang, useT } from "@/components/common/Lang";

const OPEN_DELAY_MS = 700;
const LEAVE_MS = 220;
const storageKey = (popup) => `future_pop_${popup.id}`;
const today = () => new Date().toDateString();

function hiddenToday(popup) {
  try {
    return localStorage.getItem(storageKey(popup)) === today();
  } catch {
    return false;
  }
}

function hideToday(popup) {
  try {
    localStorage.setItem(storageKey(popup), today());
  } catch {
    // 저장소를 쓸 수 없는 환경(사생활 보호 모드 등)에서는 기억하지 않는다
  }
}

let openedThisPageLoad = false;

function PopupImage({ popup }) {
  const t = useT();
  const { lang } = useLang();
  const image = lang === "en" && popup.imageEn ? popup.imageEn : popup.image;
  // eslint-disable-next-line @next/next/no-img-element -- 관리자가 올린 이미지를 원본 비율 그대로 보여 준다
  const img = <img className="notice-image" src={image.url} alt={t(popup.alt)} />;
  if (!popup.linkUrl) return img;
  return (
    <a href={popup.linkUrl} {...(popup.openInNewTab ? { target: "_blank", rel: "noopener noreferrer" } : {})}>
      {img}
    </a>
  );
}

export default function NoticePopup({ popups }) {
  const [open, setOpen] = useState(false);
  const [list, setList] = useState([]); // 이번에 보여 줄 팝업
  const [leaving, setLeaving] = useState([]); // 닫히는 중인 팝업 id
  const timers = useRef([]);

  // 오늘 숨기지 않은 팝업을 골라 잠시 뒤에 연다 (페이지를 새로 불러왔을 때 한 번)
  useEffect(() => {
    if (openedThisPageLoad) return undefined;
    const visible = popups.filter((p) => !hiddenToday(p));
    if (!visible.length) return undefined;
    const timer = setTimeout(() => {
      openedThisPageLoad = true;
      setList(visible);
      setOpen(true);
    }, OPEN_DELAY_MS);
    return () => clearTimeout(timer);
  }, [popups]);

  // 메인을 떠나면 닫는다
  useLayoutEffect(
    () => () => {
      timers.current.forEach(clearTimeout);
      setOpen(false);
    },
    [],
  );

  useEffect(() => {
    if (!open) return undefined;
    const onKey = (e) => {
      if (e.key === "Escape") setOpen(false);
    };
    addEventListener("keydown", onKey);
    return () => removeEventListener("keydown", onKey);
  }, [open]);

  function shut() {
    setOpen(false);
    document.body.style.overflow = "";
  }

  function drop(popup, remember) {
    if (remember) hideToday(popup);
    setLeaving((ids) => [...ids, popup.id]);
    timers.current.push(
      setTimeout(() => {
        setList((cur) => {
          const rest = cur.filter((p) => p.id !== popup.id);
          if (!rest.length) shut();
          return rest;
        });
      }, LEAVE_MS),
    );
  }

  return (
    <div
      id="npop"
      role="dialog"
      aria-modal="true"
      aria-label="공지 팝업"
      aria-hidden={!open}
      className={open ? "on" : ""}
      onClick={(e) => {
        if (e.target === e.currentTarget) shut();
      }}
    >
      <div className="nl" id="nl">
        {list.map((p, i) => (
          <article key={p.id} className={leaving.includes(p.id) ? "nc out" : "nc"} style={{ "--i": i }}>
            <PopupImage popup={p} />
            <div className="nf">
              <button type="button" data-a="day" onClick={() => drop(p, true)}>
                오늘 하루 열지 않기
              </button>
              <button type="button" data-a="x" aria-label="닫기" onClick={() => drop(p, false)}>
                닫기 ✕
              </button>
            </div>
          </article>
        ))}
      </div>
      <div className="na">
        <button
          type="button"
          id="nall"
          onClick={() => {
            list.forEach(hideToday);
            shut();
          }}
        >
          오늘 하루 모두 열지 않기
        </button>
        <button type="button" id="nx" onClick={shut}>
          전체 닫기 ✕
        </button>
      </div>
    </div>
  );
}
