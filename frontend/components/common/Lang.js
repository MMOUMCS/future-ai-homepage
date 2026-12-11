"use client";

// 한/영 전환. 원본 시안처럼 첫 화면은 한국어이고, 선택한 언어는 저장하지 않는다(새로고침하면 한국어).
// 문구 값은 { ko, en } (LocalizedText) 이다. 공개 API는 en이 비면 ko로 채워 주지만, 화면에서도 한 번 더 ko로 대신한다.
import { Fragment, createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";

const LangContext = createContext({ lang: "ko", setLang: () => {} });

export function LangProvider({ children }) {
  const [lang, setLang] = useState("ko");

  useEffect(() => {
    document.documentElement.lang = lang;
  }, [lang]);

  const value = useMemo(() => ({ lang, setLang }), [lang]);
  return <LangContext.Provider value={value}>{children}</LangContext.Provider>;
}

export function useLang() {
  return useContext(LangContext);
}

/** 문구 고르기: t({ ko, en }) 또는 t("한국어", "English") */
export function useT() {
  const { lang } = useLang();
  return useCallback(
    (value, en) => {
      if (en !== undefined) return lang === "en" ? en : value;
      if (value == null) return "";
      if (typeof value !== "object" || !("ko" in value)) return value;
      return lang === "en" && value.en ? value.en : value.ko;
    },
    [lang],
  );
}

/**
 * 관리자가 입력한 문구를 그린다. HTML은 받지 않고, 줄바꿈(\n)은 <br>, **문구** 는 <em> 으로 바꾼다.
 * (docs/api/page-sections.md)
 */
export function RichText({ text }) {
  if (!text) return null;
  return text.split("\n").map((line, i) => (
    <Fragment key={i}>
      {i > 0 && <br />}
      {line.split("**").map((part, j) => (j % 2 ? <em key={j}>{part}</em> : part))}
    </Fragment>
  ));
}

/** LocalizedText 를 현재 언어로 그린다. */
export function Tx({ v }) {
  const t = useT();
  return <RichText text={t(v)} />;
}

/** 코드에 고정한 화면 문구 (메뉴·버튼·라벨) */
export function L({ ko, en }) {
  const t = useT();
  return <RichText text={t(ko, en ?? ko)} />;
}
