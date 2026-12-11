"use client";

import { useEffect, useState } from "react";
import { Field, LtInput, PageHead, useToast } from "@/components/admin/ui";
import { ApiError, adminApi } from "@/lib/admin/api";
import { formatDateTime } from "@/lib/admin/format";

const lt = (v) => ({ ko: v?.ko ?? "", en: v?.en ?? "" });
const ltBody = (v) => ({ ko: v.ko, en: v.en || null });

function SiteSettingsForm() {
  const toast = useToast();
  const [form, setForm] = useState(null);
  const [errors, setErrors] = useState({});
  const [busy, setBusy] = useState(false);

  const fill = (s) =>
    setForm({
      ...s,
      inquiryNotifyEmail: s.inquiryNotifyEmail ?? "",
      fax: s.fax ?? "",
      companyName: lt(s.companyName),
      ceoName: lt(s.ceoName),
      address: lt(s.address),
      footerSlogan: lt(s.footerSlogan),
    });

  useEffect(() => {
    adminApi("/api/admin/settings")
      .then(fill)
      .catch((e) => toast(e.message, true));
  }, [toast]);

  const set = (patch) => setForm((f) => ({ ...f, ...patch }));

  async function save(e) {
    e.preventDefault();
    setBusy(true);
    setErrors({});
    try {
      const saved = await adminApi("/api/admin/settings", {
        method: "PUT",
        body: {
          inquiryNotifyEmail: form.inquiryNotifyEmail.trim() || null,
          companyName: ltBody(form.companyName),
          ceoName: ltBody(form.ceoName),
          businessRegNo: form.businessRegNo.trim(),
          tel: form.tel.trim(),
          fax: form.fax.trim() || null,
          contactEmail: form.contactEmail.trim(),
          address: ltBody(form.address),
          footerSlogan: ltBody(form.footerSlogan),
        },
      });
      fill(saved);
      toast("저장했습니다.");
    } catch (err) {
      if (err instanceof ApiError) setErrors(err.fieldErrors());
      toast(err.message, true);
    } finally {
      setBusy(false);
    }
  }

  if (!form) return <div className="panel loading">불러오는 중…</div>;
  const err = (name) => errors[name] || errors[`${name}.ko`] || errors[`${name}.en`];

  return (
    <form className="panel ed" onSubmit={save}>
      <h2>문의 알림</h2>
      <Field
        label="문의 알림 받을 메일 주소"
        hint="새 문의가 오면 이 주소로 알림 메일을 보냅니다. 비우면 보내지 않습니다."
        error={err("inquiryNotifyEmail")}
      >
        <input className="input" type="email" maxLength={254} value={form.inquiryNotifyEmail} onChange={(e) => set({ inquiryNotifyEmail: e.target.value })} />
      </Field>

      <h2>회사 정보</h2>
      <p className="caption muted" style={{ margin: 0 }}>
        사이트 푸터와 문의 영역에 쓰입니다. (사용자 화면 연결은 회사소개 기능 작업에서 이어집니다)
      </p>
      <Field label="회사명" required error={err("companyName")}>
        <LtInput value={form.companyName} onChange={(companyName) => set({ companyName })} maxLength={100} />
      </Field>
      <Field label="대표자" required error={err("ceoName")}>
        <LtInput value={form.ceoName} onChange={(ceoName) => set({ ceoName })} maxLength={50} />
      </Field>
      <div className="ed-cols">
        <Field label="사업자등록번호" error={err("businessRegNo")}>
          <input className="input" maxLength={20} value={form.businessRegNo} onChange={(e) => set({ businessRegNo: e.target.value })} />
        </Field>
        <Field label="대표 메일" required error={err("contactEmail")}>
          <input className="input" type="email" required maxLength={254} value={form.contactEmail} onChange={(e) => set({ contactEmail: e.target.value })} />
        </Field>
        <Field label="대표 전화" error={err("tel")}>
          <input className="input" maxLength={30} value={form.tel} onChange={(e) => set({ tel: e.target.value })} />
        </Field>
        <Field label="팩스" error={err("fax")}>
          <input className="input" maxLength={30} value={form.fax} onChange={(e) => set({ fax: e.target.value })} />
        </Field>
      </div>
      <Field label="주소" required error={err("address")}>
        <LtInput value={form.address} onChange={(address) => set({ address })} maxLength={300} />
      </Field>
      <Field label="푸터 문구" required error={err("footerSlogan")}>
        <LtInput value={form.footerSlogan} onChange={(footerSlogan) => set({ footerSlogan })} maxLength={200} />
      </Field>
      <div className="form-actions">
        <span className="caption muted form-msg">마지막 저장 {formatDateTime(form.updatedAt)}</span>
        <button className="btn btn-primary btn-sm" type="submit" disabled={busy}>
          {busy ? "저장 중…" : "저장"}
        </button>
      </div>
    </form>
  );
}

function PasswordForm() {
  const toast = useToast();
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");

  async function save(e) {
    e.preventDefault();
    const formEl = e.currentTarget;
    const data = new FormData(formEl);
    if (data.get("newPassword") !== data.get("confirm")) {
      setMessage("새 비밀번호가 서로 다릅니다.");
      return;
    }
    setBusy(true);
    setMessage("");
    try {
      await adminApi("/api/admin/auth/password", {
        method: "PUT",
        body: { currentPassword: data.get("currentPassword"), newPassword: data.get("newPassword") },
      });
      formEl.reset();
      toast("비밀번호를 바꿨습니다. 다른 곳에 로그인된 세션은 로그아웃됩니다.");
    } catch (err) {
      setMessage(err.errors?.[0]?.message || err.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <form className="panel ed" onSubmit={save}>
      <h2>관리자 비밀번호</h2>
      <p className="caption muted" style={{ margin: 0 }}>
        10자 이상, 영문·숫자·특수문자를 모두 넣어 주세요. 바꾸면 다른 곳에 로그인된 세션은 로그아웃됩니다.
      </p>
      <div className="ed-cols">
        <Field label="현재 비밀번호" required>
          <input className="input" name="currentPassword" type="password" autoComplete="current-password" required />
        </Field>
        <div />
        <Field label="새 비밀번호" required>
          <input className="input" name="newPassword" type="password" autoComplete="new-password" minLength={10} required />
        </Field>
        <Field label="새 비밀번호 확인" required>
          <input className="input" name="confirm" type="password" autoComplete="new-password" minLength={10} required />
        </Field>
      </div>
      <div className="form-actions">
        <span className="form-msg err">{message}</span>
        <button className="btn btn-primary btn-sm" type="submit" disabled={busy}>
          {busy ? "바꾸는 중…" : "비밀번호 바꾸기"}
        </button>
      </div>
    </form>
  );
}

export default function Settings() {
  return (
    <>
      <PageHead eyebrow="Settings" title="사이트 설정 · 계정" />
      <SiteSettingsForm />
      <PasswordForm />
    </>
  );
}
