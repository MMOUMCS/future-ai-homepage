"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useState } from "react";
import { ApiError, adminApi, clearCsrfToken, fetchCsrfToken } from "@/lib/admin/api";

/** 로그인 후 돌아갈 주소. 다른 사이트로 보내지 않도록 /admin 으로 시작하는 경로만 받는다. */
function safeNext(value) {
  return value && /^\/admin(\/|$|\?)/.test(value) && !value.startsWith("//") ? value : "/admin";
}

export default function LoginForm() {
  const params = useSearchParams();
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function onSubmit(e) {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    setBusy(true);
    setError("");
    try {
      await fetchCsrfToken();
      await adminApi("/api/admin/auth/login", {
        method: "POST",
        body: { username: form.get("username"), password: form.get("password") },
        redirectOn401: false,
      });
      // 로그인하면 세션과 CSRF 토큰이 바뀐다
      clearCsrfToken();
      // 세션이 바뀌었으므로 화면 상태를 모두 버리고 새로 연다
      window.location.assign(safeNext(params.get("next")));
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "로그인하지 못했습니다.");
      setBusy(false);
    }
  }

  return (
    <section className="login">
      <form className="login-card" onSubmit={onSubmit}>
        <div className="login-brand">
          {/* eslint-disable-next-line @next/next/no-img-element -- 업로드 이미지·로고를 원본 그대로 보여 준다 */}
          <img className="brand-logo" src="/assets/images/admin/logo.png" alt="FUTURE AI" height="56" />
        </div>
        <h1 className="display-md" style={{ textAlign: "center" }}>
          관리자 로그인
        </h1>
        <div className="field">
          <label htmlFor="l-user">아이디</label>
          <input className="input" id="l-user" name="username" autoComplete="username" required />
        </div>
        <div className="field">
          <label htmlFor="l-pass">비밀번호</label>
          <input className="input" id="l-pass" name="password" type="password" autoComplete="current-password" required />
        </div>
        <p className="form-msg err" role="alert">
          {error}
        </p>
        <button className="btn btn-primary" type="submit" style={{ width: "100%" }} disabled={busy}>
          {busy ? "확인 중…" : "로그인"}
        </button>
        <Link className="caption" href="/" style={{ textAlign: "center" }}>
          ‹ 사이트로 돌아가기
        </Link>
      </form>
    </section>
  );
}
