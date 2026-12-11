"use client";

import { useCallback, useEffect, useState } from "react";
import ImageField from "@/components/admin/ImageField";
import { Field, LtInput, Modal, PageHead, useToast } from "@/components/admin/ui";
import { ApiError, adminApi } from "@/lib/admin/api";
import { formatDateTime, fromLocalInput, toLocalInput } from "@/lib/admin/format";

const IMAGE_SPEC = "메인 화면 공지 팝업 이미지. 세로형(예: 900×1200px)을 권장합니다.";

function emptyForm() {
  return {
    title: "",
    image: null,
    imageEn: null,
    alt: { ko: "", en: "" },
    linkUrl: "",
    openInNewTab: false,
    startsAt: toLocalInput(new Date().toISOString()),
    endsAt: "",
    active: true,
  };
}

function toForm(p) {
  return {
    title: p.title,
    image: p.image,
    imageEn: p.imageEn,
    alt: { ko: p.alt.ko, en: p.alt.en ?? "" },
    linkUrl: p.linkUrl ?? "",
    openInNewTab: p.openInNewTab,
    startsAt: toLocalInput(p.startsAt),
    endsAt: toLocalInput(p.endsAt),
    active: p.active,
  };
}

/** 지금 사이트에 보이는지 */
function stateOf(p, now) {
  if (!p.active) return ["off", "꺼짐"];
  if (Date.parse(p.startsAt) > now) return ["progress", "예약"];
  if (p.endsAt && Date.parse(p.endsAt) <= now) return ["off", "종료"];
  return ["done", "노출 중"];
}

export default function Popups() {
  const toast = useToast();
  const [rows, setRows] = useState(null);
  const [loadedAt, setLoadedAt] = useState(0);
  const [editing, setEditing] = useState(null); // { id: number|null, form }
  const [errors, setErrors] = useState({});
  const [busy, setBusy] = useState(false);

  const load = useCallback(
    () =>
      adminApi("/api/admin/popups")
        .then((list) => {
          setRows(list);
          setLoadedAt(Date.now());
        })
        .catch((e) => toast(e.message, true)),
    [toast],
  );

  useEffect(() => {
    load();
  }, [load]);

  const setForm = (patch) => setEditing((e) => ({ ...e, form: { ...e.form, ...patch } }));

  async function save() {
    const f = editing.form;
    if (!f.image) {
      setErrors({ imageId: "이미지를 올려 주세요." });
      return;
    }
    setBusy(true);
    setErrors({});
    const body = {
      title: f.title,
      imageId: f.image.id,
      imageEnId: f.imageEn?.id ?? null,
      alt: { ko: f.alt.ko, en: f.alt.en || null },
      linkUrl: f.linkUrl.trim() || null,
      openInNewTab: f.openInNewTab,
      startsAt: fromLocalInput(f.startsAt),
      endsAt: fromLocalInput(f.endsAt),
      active: f.active,
    };
    try {
      await adminApi(editing.id ? `/api/admin/popups/${editing.id}` : "/api/admin/popups", {
        method: editing.id ? "PUT" : "POST",
        body,
      });
      toast("저장했습니다. 사이트에 바로 반영됩니다.");
      setEditing(null);
      load();
    } catch (err) {
      if (err instanceof ApiError) setErrors(err.fieldErrors());
      toast(err.message, true);
    } finally {
      setBusy(false);
    }
  }

  async function remove(p) {
    if (!window.confirm(`"${p.title}" 팝업을 삭제할까요?`)) return;
    try {
      await adminApi(`/api/admin/popups/${p.id}`, { method: "DELETE" });
      toast("삭제했습니다.");
      load();
    } catch (e) {
      toast(e.message, true);
    }
  }

  async function move(index, delta) {
    const ids = rows.map((r) => r.id);
    const [moved] = ids.splice(index, 1);
    ids.splice(index + delta, 0, moved);
    try {
      await adminApi("/api/admin/popups/order", { method: "PUT", body: { ids } });
      load();
    } catch (e) {
      toast(e.message, true);
      load();
    }
  }

  return (
    <>
      <PageHead eyebrow="Content" title="팝업">
        <button
          className="btn btn-primary btn-sm"
          type="button"
          onClick={() => {
            setErrors({});
            setEditing({ id: null, form: emptyForm() });
          }}
        >
          + 새 팝업
        </button>
      </PageHead>
      <div className="panel">
        <p className="caption muted" style={{ marginTop: 0 }}>
          사용 중이고 기간 안에 있는 팝업이 순서대로 메인 화면에 뜹니다. 방문자가 &quot;오늘 하루 열지 않기&quot;를 누르면 그날은 다시 뜨지 않습니다.
        </p>
        {!rows ? (
          <div className="loading">불러오는 중…</div>
        ) : rows.length ? (
          <table className="table">
            <thead>
              <tr>
                <th>순서</th>
                <th>이미지</th>
                <th>이름</th>
                <th>기간</th>
                <th>상태</th>
                <th />
              </tr>
            </thead>
            <tbody>
              {rows.map((p, i) => {
                const [cls, label] = stateOf(p, loadedAt);
                return (
                  <tr key={p.id}>
                    <td>
                      <span className="order-btns">
                        <button type="button" aria-label="위로" disabled={i === 0} onClick={() => move(i, -1)}>
                          ↑
                        </button>
                        <button type="button" aria-label="아래로" disabled={i === rows.length - 1} onClick={() => move(i, 1)}>
                          ↓
                        </button>
                      </span>
                    </td>
                    <td>
                      {/* eslint-disable-next-line @next/next/no-img-element -- 업로드 이미지·로고를 원본 그대로 보여 준다 */}
                      <img className="thumb" src={p.image.url} alt="" />
                    </td>
                    <td className="title-cell">{p.title}</td>
                    <td className="nowrap caption">
                      {formatDateTime(p.startsAt)} ~ {p.endsAt ? formatDateTime(p.endsAt) : "종료 없음"}
                    </td>
                    <td>
                      <span className={`status ${cls}`}>{label}</span>
                    </td>
                    <td className="actions">
                      <button
                        className="link-btn"
                        type="button"
                        onClick={() => {
                          setErrors({});
                          setEditing({ id: p.id, form: toForm(p) });
                        }}
                      >
                        편집
                      </button>
                      <button className="link-btn danger" type="button" onClick={() => remove(p)}>
                        삭제
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        ) : (
          <p className="empty">등록된 팝업이 없습니다.</p>
        )}
      </div>

      <Modal
        title={editing?.id ? "팝업 편집" : "새 팝업"}
        open={!!editing}
        onClose={() => setEditing(null)}
        onSubmit={save}
        busy={busy}
      >
        {editing && (
          <div className="ed">
            <Field label="관리용 이름" required hint="사이트에는 보이지 않습니다." error={errors.title}>
              <input className="input" maxLength={100} required value={editing.form.title} onChange={(e) => setForm({ title: e.target.value })} />
            </Field>
            <Field label="이미지" required error={errors.imageId}>
              <ImageField image={editing.form.image} onChange={(image) => setForm({ image })} spec={IMAGE_SPEC} />
            </Field>
            <Field label="영문 화면 이미지" hint="비우면 영문 화면에도 위 이미지를 씁니다." error={errors.imageEnId}>
              <ImageField image={editing.form.imageEn} onChange={(imageEn) => setForm({ imageEn })} optional />
            </Field>
            <Field label="대체 텍스트" hint="이미지를 볼 수 없는 방문자(화면 낭독기)에게 읽어 줄 설명" error={errors.alt}>
              <LtInput value={editing.form.alt} onChange={(alt) => setForm({ alt })} maxLength={200} />
            </Field>
            <Field label="클릭 시 이동할 주소" hint="예: /notice/12 또는 https://… 비우면 클릭해도 이동하지 않습니다." error={errors.linkUrl}>
              <input className="input" maxLength={500} value={editing.form.linkUrl} onChange={(e) => setForm({ linkUrl: e.target.value })} />
            </Field>
            <label className="ed-check">
              <input type="checkbox" checked={editing.form.openInNewTab} onChange={(e) => setForm({ openInNewTab: e.target.checked })} /> 새 창으로
              열기
            </label>
            <div className="ed-cols">
              <Field label="시작 일시" required error={errors.startsAt}>
                <input className="input" type="datetime-local" required value={editing.form.startsAt} onChange={(e) => setForm({ startsAt: e.target.value })} />
              </Field>
              <Field label="종료 일시" hint="비우면 끄기 전까지 계속 보입니다." error={errors.endsAt}>
                <input className="input" type="datetime-local" value={editing.form.endsAt} onChange={(e) => setForm({ endsAt: e.target.value })} />
              </Field>
            </div>
            <label className="ed-check">
              <input type="checkbox" checked={editing.form.active} onChange={(e) => setForm({ active: e.target.checked })} /> 사용
            </label>
          </div>
        )}
      </Modal>
    </>
  );
}
