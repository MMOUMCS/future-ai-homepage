"use client";

import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import RichEditor from "@/components/admin/RichEditor";
import { Field, LtInput, PageHead, useToast } from "@/components/admin/ui";
import { ApiError, adminApi } from "@/lib/admin/api";
import { formatDateTime, fromLocalInput, toLocalInput } from "@/lib/admin/format";

const EMPTY = {
  title: { ko: "", en: "" },
  bodyHtml: { ko: "", en: "" },
  authorName: "관리자",
  pinned: false,
  published: true,
  publishedAt: "",
};

/** 서버 응답(AdminNotice) → 입력 상태 */
function toForm(n) {
  return {
    title: { ko: n.title.ko, en: n.title.en ?? "" },
    bodyHtml: { ko: n.bodyHtml.ko, en: n.bodyHtml.en ?? "" },
    authorName: n.authorName,
    pinned: n.pinned,
    published: n.published,
    publishedAt: toLocalInput(n.publishedAt),
  };
}

export default function NoticeEdit() {
  const { id } = useParams();
  const isNew = id === "new";
  const router = useRouter();
  const toast = useToast();
  const [form, setForm] = useState(isNew ? EMPTY : null);
  const [meta, setMeta] = useState(null);
  const [lang, setLang] = useState("ko");
  const [editorKey, setEditorKey] = useState(0);
  const [errors, setErrors] = useState({});
  const [busy, setBusy] = useState(false);
  const [loadError, setLoadError] = useState("");

  useEffect(() => {
    if (isNew) return;
    adminApi(`/api/admin/notices/${encodeURIComponent(id)}`)
      .then((n) => {
        setForm(toForm(n));
        setMeta(n);
      })
      .catch((e) => setLoadError(e.message));
  }, [id, isNew]);

  const set = (patch) => setForm((f) => ({ ...f, ...patch }));

  async function save(e) {
    e.preventDefault();
    setBusy(true);
    setErrors({});
    const body = {
      title: { ko: form.title.ko, en: form.title.en || null },
      bodyHtml: { ko: form.bodyHtml.ko, en: form.bodyHtml.en || null },
      authorName: form.authorName,
      pinned: form.pinned,
      published: form.published,
      publishedAt: fromLocalInput(form.publishedAt),
    };
    try {
      const saved = await adminApi(isNew ? "/api/admin/notices" : `/api/admin/notices/${id}`, {
        method: isNew ? "POST" : "PUT",
        body,
      });
      toast("저장했습니다. 사이트에 바로 반영됩니다.");
      if (isNew) {
        router.replace(`/admin/notices/${saved.id}`);
        return;
      }
      // 서버가 정화한 본문으로 다시 그린다 (허용되지 않은 서식은 여기서 사라진다)
      setForm(toForm(saved));
      setMeta(saved);
      setEditorKey((k) => k + 1);
    } catch (err) {
      if (err instanceof ApiError) setErrors(err.fieldErrors());
      toast(err.message, true);
    } finally {
      setBusy(false);
    }
  }

  if (loadError) {
    return (
      <>
        <PageHead eyebrow="Content" title="공지 편집" />
        <p className="form-msg err">{loadError}</p>
        <Link href="/admin/notices">‹ 목록으로</Link>
      </>
    );
  }
  if (!form) return <div className="loading">불러오는 중…</div>;

  return (
    <>
      <PageHead eyebrow="Content" title={isNew ? "새 공지" : "공지 편집"}>
        <Link className="btn btn-secondary btn-sm" href="/admin/notices">
          목록
        </Link>
        {!isNew && meta?.published && (
          <a className="btn btn-secondary btn-sm" href={`/notice/${id}`} target="_blank" rel="noopener noreferrer">
            사이트에서 보기 ↗
          </a>
        )}
      </PageHead>
      <form className="panel ed" onSubmit={save}>
        <Field label="제목" required error={errors["title.ko"] || errors["title.en"] || errors.title}>
          <LtInput value={form.title} onChange={(title) => set({ title })} maxLength={200} />
        </Field>
        <Field
          label="본문"
          required
          error={errors["bodyHtml.ko"] || errors.bodyHtml}
          hint="허용된 서식(제목, 굵게, 목록, 인용, 링크, 이미지 등)만 저장됩니다. 영문 본문을 비우면 영문 화면에 한국어 본문이 나옵니다."
        >
          <div className="rte-tabs">
            {[
              ["ko", "한국어"],
              ["en", "ENGLISH"],
            ].map(([key, label]) => (
              <button key={key} type="button" className={lang === key ? "on" : ""} onClick={() => setLang(key)}>
                {label}
              </button>
            ))}
          </div>
          <RichEditor
            key={`${lang}-${editorKey}`}
            initialHtml={form.bodyHtml[lang]}
            placeholder={lang === "ko" ? "본문을 입력하세요" : "English body (optional)"}
            onChange={(html) => setForm((f) => ({ ...f, bodyHtml: { ...f.bodyHtml, [lang]: html } }))}
          />
        </Field>
        <div className="ed-cols">
          <Field label="작성자" error={errors.authorName}>
            <input className="input" maxLength={50} value={form.authorName} onChange={(e) => set({ authorName: e.target.value })} />
          </Field>
          <Field label="게시 일시" hint="비우면 저장하는 시각. 미래 시각이면 그때부터 사이트에 보입니다." error={errors.publishedAt}>
            <input
              className="input"
              type="datetime-local"
              value={form.publishedAt}
              onChange={(e) => set({ publishedAt: e.target.value })}
            />
          </Field>
        </div>
        <label className="ed-check">
          <input type="checkbox" checked={form.published} onChange={(e) => set({ published: e.target.checked })} /> 사이트에
          공개
        </label>
        <label className="ed-check">
          <input type="checkbox" checked={form.pinned} onChange={(e) => set({ pinned: e.target.checked })} /> 목록 맨 위에 고정
        </label>
        <div className="form-actions">
          {meta && (
            <span className="caption muted form-msg">
              조회 {meta.viewCount} · 마지막 수정 {formatDateTime(meta.updatedAt)}
            </span>
          )}
          <button className="btn btn-primary btn-sm" type="submit" disabled={busy}>
            {busy ? "저장 중…" : "저장"}
          </button>
        </div>
      </form>
    </>
  );
}
