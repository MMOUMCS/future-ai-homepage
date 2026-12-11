"use client";

import ImageField from "@/components/admin/ImageField";
import { Field, LtInput, Modal, PageHead } from "@/components/admin/ui";
import { useEditor } from "@/components/admin/useEditor";
import { useList } from "@/components/admin/useList";
import { ltIn, ltOut } from "@/lib/admin/format";

const empty = () => ({ year: new Date().getFullYear(), title: ltIn(), items: [ltIn()], image: null, sortOrder: 0, visible: true });
const toForm = (h) => ({ year: h.year, title: ltIn(h.title), items: h.items.map(ltIn), image: h.image, sortOrder: h.sortOrder, visible: h.visible });
const toBody = (f) => ({
  year: Number(f.year),
  title: ltOut(f.title),
  items: f.items.filter((x) => x.ko.trim() || x.en.trim()).map(ltOut),
  imageId: f.image?.id ?? null,
  sortOrder: Number(f.sortOrder) || 0,
  visible: f.visible,
});

export default function History() {
  const { rows, reload, remove } = useList("/api/admin/company/history");
  const ed = useEditor({ url: "/api/admin/company/history", toBody, onSaved: reload });
  const f = ed.editing?.form;

  return (
    <>
      <PageHead eyebrow="Company" title="연혁">
        <button className="btn btn-primary btn-sm" type="button" onClick={() => ed.open(null, empty())}>
          + 연혁 추가
        </button>
      </PageHead>
      <div className="panel">
        <p className="caption muted" style={{ marginTop: 0 }}>
          회사소개 화면의 연혁입니다. 연도 순서로 보이며, 같은 연도 안에서는 &apos;같은 해 순서&apos; 값이 작은 것이 먼저 나옵니다. 사진을 올리지 않은 해는 시안의 기본 사진이 보입니다.
        </p>
        {!rows ? (
          <div className="loading">불러오는 중…</div>
        ) : rows.length ? (
          <table className="table">
            <thead>
              <tr>
                <th>연도</th>
                <th>사진</th>
                <th>제목</th>
                <th>항목</th>
                <th>상태</th>
                <th />
              </tr>
            </thead>
            <tbody>
              {rows.map((h) => (
                <tr key={h.id}>
                  <td className="nowrap">{h.year}</td>
                  <td>
                    {/* eslint-disable-next-line @next/next/no-img-element -- 업로드 이미지를 원본 그대로 보여 준다 */}
                    {h.image ? <img className="thumb" src={h.image.url} alt="" /> : <span className="caption muted">기본</span>}
                  </td>
                  <td className="title-cell">{h.title.ko}</td>
                  <td className="caption">{h.items.map((x) => x.ko).join(" · ")}</td>
                  <td>
                    <span className={`status ${h.visible ? "done" : "off"}`}>{h.visible ? "노출" : "숨김"}</span>
                  </td>
                  <td className="actions">
                    <button className="link-btn" type="button" onClick={() => ed.open(h.id, toForm(h))}>
                      편집
                    </button>
                    <button className="link-btn danger" type="button" onClick={() => remove(h, `${h.year} ${h.title.ko}`)}>
                      삭제
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        ) : (
          <p className="empty">등록된 연혁이 없습니다.</p>
        )}
      </div>

      <Modal title={ed.editing?.id ? "연혁 편집" : "연혁 추가"} open={!!ed.editing} onClose={ed.close} onSubmit={ed.save} busy={ed.busy}>
        {f && (
          <div className="ed">
            <div className="ed-cols">
              <Field label="연도" required error={ed.errorOf("year")}>
                <input className="input" type="number" min={1900} max={2100} required value={f.year} onChange={(e) => ed.set({ year: e.target.value })} />
              </Field>
              <Field label="같은 해 순서" hint="작을수록 먼저" error={ed.errorOf("sortOrder")}>
                <input className="input" type="number" value={f.sortOrder} onChange={(e) => ed.set({ sortOrder: e.target.value })} />
              </Field>
            </div>
            <Field label="제목" required hint="100자 이하" error={ed.errorOf("title")}>
              <LtInput value={f.title} onChange={(title) => ed.set({ title })} maxLength={100} />
            </Field>
            <fieldset className="ed-group">
              <legend>세부 항목 (최대 10개)</legend>
              <div className="ed-list">
                {f.items.map((item, i) => (
                  <div className="ed-item" key={i}>
                    <div className="ed-item-head">
                      <span>항목 {i + 1}</span>
                      <button type="button" onClick={() => ed.set({ items: f.items.filter((_, j) => j !== i) })}>
                        삭제
                      </button>
                    </div>
                    <Field label="" error={ed.errorOf(`items[${i}]`)}>
                      <LtInput value={item} maxLength={200} onChange={(v) => ed.set({ items: f.items.map((x, j) => (j === i ? v : x)) })} />
                    </Field>
                  </div>
                ))}
              </div>
              {f.items.length < 10 && (
                <button className="btn btn-secondary btn-sm ed-add" type="button" onClick={() => ed.set({ items: [...f.items, ltIn()] })}>
                  + 항목 추가
                </button>
              )}
            </fieldset>
            <Field label="사진" error={ed.errorOf("imageId")}>
              <ImageField image={f.image} onChange={(image) => ed.set({ image })} optional spec="가로형 사진(예: 1200×800px)" />
            </Field>
            <label className="ed-check">
              <input type="checkbox" checked={f.visible} onChange={(e) => ed.set({ visible: e.target.checked })} /> 사이트에 보이기
            </label>
          </div>
        )}
      </Modal>
    </>
  );
}
