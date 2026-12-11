"use client";

// 메인 화면 구축사례 카드. 구축사례 화면의 사업실적과는 따로 관리한다.
import { useState } from "react";
import ImageField from "@/components/admin/ImageField";
import { Field, LtInput, Modal, PageHead } from "@/components/admin/ui";
import { useEditor } from "@/components/admin/useEditor";
import { OrderButtons, useList } from "@/components/admin/useList";
import { useSchemas } from "@/components/admin/useSchemas";
import { ltIn, ltOut } from "@/lib/admin/format";

const KINDS = [
  ["FEATURED", "대표 프로젝트", "메인 '대표 프로젝트' 영역의 카드입니다."],
  ["MAJOR", "실제 프로젝트 (흐르는 카드)", "메인 '실제 프로젝트로 증명하는 기술력' 영역에서 옆으로 흐르는 카드입니다."],
];

const empty = (kind) => ({
  kind,
  client: ltIn(),
  title: ltIn(),
  summary: ltIn(),
  period: ltIn(),
  field: ltIn(),
  image: null,
  icon: "bldg",
  scene: "gov",
  progress: "",
  visible: true,
});
const toForm = (c) => ({
  kind: c.kind,
  client: ltIn(c.client),
  title: ltIn(c.title),
  summary: ltIn(c.summary),
  period: ltIn(c.period),
  field: ltIn(c.field),
  image: c.image,
  icon: c.icon,
  scene: c.scene,
  progress: c.progress ?? "",
  visible: c.visible,
});
const toBody = (f) => ({
  kind: f.kind,
  client: ltOut(f.client),
  title: ltOut(f.title),
  summary: ltOut(f.summary),
  period: ltOut(f.period),
  field: ltOut(f.field),
  imageId: f.image?.id ?? null,
  icon: f.icon,
  scene: f.scene,
  progress: f.progress === "" ? null : Number(f.progress),
  visible: f.visible,
});

export default function HomeCases() {
  const schemas = useSchemas();
  const [kind, setKind] = useState("FEATURED");
  const { rows, reload, move, remove } = useList(`/api/admin/home-cases?kind=${kind}`, {
    orderUrl: `/api/admin/home-cases/order?kind=${kind}`,
    deleteUrl: (row) => `/api/admin/home-cases/${row.id}`,
  });
  const ed = useEditor({ url: "/api/admin/home-cases", toBody, onSaved: reload });
  const f = ed.editing?.form;
  const select = (name, options) => (
    <select className="input" value={f[name]} onChange={(e) => ed.set({ [name]: e.target.value })}>
      {(options ?? [f[name]]).map((o) => (
        <option key={o} value={o}>
          {o}
        </option>
      ))}
    </select>
  );

  return (
    <>
      <PageHead eyebrow="Home" title="메인 구축사례 카드">
        <button className="btn btn-primary btn-sm" type="button" onClick={() => ed.open(null, empty(kind))}>
          + 카드 추가
        </button>
      </PageHead>
      <div className="page-tabs">
        {KINDS.map(([key, label]) => (
          <button key={key} type="button" className={key === kind ? "on" : ""} onClick={() => setKind(key)}>
            {label}
          </button>
        ))}
      </div>
      <div className="panel">
        <p className="caption muted" style={{ marginTop: 0 }}>
          {KINDS.find(([key]) => key === kind)[2]} 구축사례 화면의 사업실적과는 별개입니다. 사진이 없으면 고른 배경 그림이 보입니다.
        </p>
        {!rows ? (
          <div className="loading">불러오는 중…</div>
        ) : rows.length ? (
          <table className="table">
            <thead>
              <tr>
                <th>순서</th>
                <th>사진</th>
                <th>기관 · 사업</th>
                <th>수행 기간</th>
                <th>상태</th>
                <th />
              </tr>
            </thead>
            <tbody>
              {rows.map((c, i) => (
                <tr key={c.id}>
                  <td>
                    <OrderButtons index={i} count={rows.length} onMove={move} />
                  </td>
                  <td>
                    {/* eslint-disable-next-line @next/next/no-img-element -- 업로드 이미지를 원본 그대로 보여 준다 */}
                    {c.image ? <img className="thumb" src={c.image.url} alt="" /> : <span className="caption muted">기본</span>}
                  </td>
                  <td className="title-cell">
                    <b>{c.client.ko}</b> · {c.title.ko}
                  </td>
                  <td className="caption">{c.period.ko}</td>
                  <td>
                    <span className={`status ${c.visible ? "done" : "off"}`}>{c.visible ? "노출" : "숨김"}</span>
                  </td>
                  <td className="actions">
                    <button className="link-btn" type="button" onClick={() => ed.open(c.id, toForm(c))}>
                      편집
                    </button>
                    <button className="link-btn danger" type="button" onClick={() => remove(c, `${c.client.ko} ${c.title.ko}`)}>
                      삭제
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        ) : (
          <p className="empty">등록된 카드가 없습니다.</p>
        )}
      </div>

      <Modal title={ed.editing?.id ? "카드 편집" : "카드 추가"} open={!!ed.editing} onClose={ed.close} onSubmit={ed.save} busy={ed.busy}>
        {f && (
          <div className="ed">
            <p className="caption muted">{KINDS.find(([key]) => key === f.kind)[1]}</p>
            <Field label="기관명" required error={ed.errorOf("client")}>
              <LtInput value={f.client} onChange={(client) => ed.set({ client })} maxLength={100} />
            </Field>
            <Field label="사업명" required error={ed.errorOf("title")}>
              <LtInput value={f.title} onChange={(title) => ed.set({ title })} maxLength={200} />
            </Field>
            <Field label="요약" error={ed.errorOf("summary")}>
              <LtInput value={f.summary} onChange={(summary) => ed.set({ summary })} maxLength={500} multiline rows={2} />
            </Field>
            <div className="ed-cols">
              <Field label="수행 기간" hint="예: 45개월 연속" error={ed.errorOf("period")}>
                <LtInput value={f.period} onChange={(period) => ed.set({ period })} maxLength={100} />
              </Field>
              <Field label="분야" hint="수행 기간이 없을 때 대신 보임" error={ed.errorOf("field")}>
                <LtInput value={f.field} onChange={(field) => ed.set({ field })} maxLength={100} />
              </Field>
            </div>
            <div className="ed-cols">
              <Field label="기관 아이콘" error={ed.errorOf("icon")}>
                {select("icon", schemas?.options.orgIcons)}
              </Field>
              <Field label="사진이 없을 때 배경 그림" error={ed.errorOf("scene")}>
                {select("scene", schemas?.options.scenes)}
              </Field>
            </div>
            {f.kind === "MAJOR" && (
              <Field label="수행 기간 막대 길이(%)" hint="0~100. 비우면 막대를 그리지 않습니다." error={ed.errorOf("progress")}>
                <input className="input" type="number" min={0} max={100} value={f.progress} onChange={(e) => ed.set({ progress: e.target.value })} />
              </Field>
            )}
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
