"use client";

// 관리자 화면 공통 부품: 알림(토스트), 입력칸, 한/영 입력칸, 모달, 페이지 이동
import { createContext, useCallback, useContext, useEffect, useRef, useState } from "react";

// ---------- 토스트 ----------
const ToastContext = createContext(() => {});

export function ToastProvider({ children }) {
  const [toast, setToast] = useState(null);
  const timer = useRef(null);
  const show = useCallback((message, error = false) => {
    clearTimeout(timer.current);
    setToast({ message, error });
    timer.current = setTimeout(() => setToast(null), 2600);
  }, []);
  return (
    <ToastContext.Provider value={show}>
      {children}
      <div className={`toast${toast ? " show" : ""}${toast?.error ? " err" : ""}`} role="status">
        {toast?.message}
      </div>
    </ToastContext.Provider>
  );
}

/** toast("저장했습니다.") / toast("실패", true) */
export function useToast() {
  return useContext(ToastContext);
}

// ---------- 화면 머리 ----------
export function PageHead({ eyebrow, title, children }) {
  useEffect(() => {
    document.title = `${title} | FUTURE AI 관리자`;
  }, [title]);
  return (
    <header className="content-head">
      <div>
        <p className="eyebrow">{eyebrow}</p>
        <h1 className="display-md">{title}</h1>
      </div>
      <div className="head-actions">{children}</div>
    </header>
  );
}

// ---------- 입력칸 ----------
export function Field({ label, required, hint, error, children }) {
  return (
    <div className="field">
      <label>
        {label}
        {required && <span className="req"> *</span>}
      </label>
      {children}
      {hint && !error && <p className="hint">{hint}</p>}
      {error && <p className="err-text">{error}</p>}
    </div>
  );
}

/**
 * 한/영 입력칸. value 는 {ko, en}. 영문이 비면 사용자 화면에 한글이 나온다.
 * @param {{ value: {ko: string, en?: string|null}, onChange: Function, multiline?: boolean, maxLength?: number }} props
 */
export function LtInput({ value, onChange, multiline = false, maxLength, rows = 4 }) {
  const Tag = multiline ? "textarea" : "input";
  const cls = multiline ? "textarea" : "input";
  const v = value ?? { ko: "", en: "" };
  return (
    <div className="lt-pair">
      <div>
        <span className="lang">한국어</span>
        <Tag
          className={cls}
          rows={multiline ? rows : undefined}
          maxLength={maxLength}
          value={v.ko ?? ""}
          onChange={(e) => onChange({ ...v, ko: e.target.value })}
        />
      </div>
      <div>
        <span className="lang">ENGLISH (비우면 한국어 표시)</span>
        <Tag
          className={cls}
          rows={multiline ? rows : undefined}
          maxLength={maxLength}
          value={v.en ?? ""}
          onChange={(e) => onChange({ ...v, en: e.target.value })}
        />
      </div>
    </div>
  );
}

// ---------- 모달 ----------
export function Modal({ title, open, onClose, onSubmit, submitLabel = "저장", busy = false, children }) {
  const ref = useRef(null);
  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    if (open && !dialog.open) dialog.showModal();
    if (!open && dialog.open) dialog.close();
  }, [open]);
  return (
    <dialog className="modal" ref={ref} onClose={onClose}>
      <form
        className="modal-inner"
        onSubmit={(e) => {
          e.preventDefault();
          onSubmit?.();
        }}
      >
        <header>
          <h2>{title}</h2>
          <button className="icon-btn" type="button" aria-label="닫기" onClick={onClose}>
            ✕
          </button>
        </header>
        <div className="modal-body">{children}</div>
        <footer>
          <button className="btn btn-secondary btn-sm" type="button" onClick={onClose}>
            취소
          </button>
          {onSubmit && (
            <button className="btn btn-primary btn-sm" type="submit" disabled={busy}>
              {busy ? "저장 중…" : submitLabel}
            </button>
          )}
        </footer>
      </form>
    </dialog>
  );
}

// ---------- 페이지 이동 ----------
export function Pager({ page, totalPages, onChange }) {
  if (totalPages <= 1) return null;
  const from = Math.max(0, Math.min(page - 4, totalPages - 9));
  const pages = Array.from({ length: Math.min(9, totalPages) }, (_, i) => from + i);
  return (
    <nav className="pager" aria-label="페이지">
      <button type="button" disabled={page === 0} onClick={() => onChange(page - 1)} aria-label="이전">
        ‹
      </button>
      {pages.map((p) => (
        <button type="button" key={p} className={p === page ? "on" : ""} onClick={() => onChange(p)}>
          {p + 1}
        </button>
      ))}
      <button type="button" disabled={page >= totalPages - 1} onClick={() => onChange(page + 1)} aria-label="다음">
        ›
      </button>
    </nav>
  );
}
