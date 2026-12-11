"use client";

import ImageField from "@/components/admin/ImageField";
import { Field, LtInput, Modal, PageHead } from "@/components/admin/ui";
import { useEditor } from "@/components/admin/useEditor";
import { OrderButtons, useList } from "@/components/admin/useList";
import { useSchemas } from "@/components/admin/useSchemas";
import { ltIn, ltOut } from "@/lib/admin/format";

const empty = () => ({ name: ltIn(), icon: "bldg", logo: null, visible: true });
const toForm = (p) => ({ name: ltIn(p.name), icon: p.icon, logo: p.logo, visible: p.visible });
const toBody = (f) => ({ name: ltOut(f.name), icon: f.icon, logoImageId: f.logo?.id ?? null, visible: f.visible });

export default function Partners() {
  const schemas = useSchemas();
  const { rows, reload, move, remove } = useList("/api/admin/partners", { orderUrl: "/api/admin/partners/order" });
  const ed = useEditor({ url: "/api/admin/partners", toBody, onSaved: reload });
  const f = ed.editing?.form;

  return (
    <>
      <PageHead eyebrow="Company" title="협력 기관 · 고객사 로고">
        <button className="btn btn-primary btn-sm" type="button" onClick={() => ed.open(null, empty())}>
          + 기관 추가
        </button>
      </PageHead>
      <div className="panel">
        <p className="caption muted" style={{ marginTop: 0 }}>
          메인 첫 화면 바로 아래 로고 띠와 회사소개 화면에 이 순서대로 보입니다. 메인 로고 띠는 개수에 맞춰 간격을 자동으로 나누고, 한 줄에 다 안 들어가면 천천히 흐릅니다. 로고 이미지를 올리지 않은 기관은 메인에서 이름 글자로 보입니다.
        </p>
        {!rows ? (
          <div className="loading">불러오는 중…</div>
        ) : (
          <table className="table">
            <thead>
              <tr>
                <th>순서</th>
                <th>로고·아이콘</th>
                <th>기관명</th>
                <th>상태</th>
                <th />
              </tr>
            </thead>
            <tbody>
              {rows.map((p, i) => (
                <tr key={p.id}>
                  <td>
                    <OrderButtons index={i} count={rows.length} onMove={move} />
                  </td>
                  <td>
                    {/* eslint-disable-next-line @next/next/no-img-element -- 업로드 이미지를 원본 그대로 보여 준다 */}
                    {p.logo ? <img className="thumb" src={p.logo.url} alt="" /> : <span className="caption muted">{p.icon}</span>}
                  </td>
                  <td className="title-cell">
                    {p.name.ko}
                    {p.name.en && <div className="caption muted">{p.name.en}</div>}
                  </td>
                  <td>
                    <span className={`status ${p.visible ? "done" : "off"}`}>{p.visible ? "노출" : "숨김"}</span>
                  </td>
                  <td className="actions">
                    <button className="link-btn" type="button" onClick={() => ed.open(p.id, toForm(p))}>
                      편집
                    </button>
                    <button className="link-btn danger" type="button" onClick={() => remove(p, p.name.ko)}>
                      삭제
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      <Modal title={ed.editing?.id ? "협력 기관 편집" : "협력 기관 추가"} open={!!ed.editing} onClose={ed.close} onSubmit={ed.save} busy={ed.busy}>
        {f && (
          <div className="ed">
            <Field label="기관명" required hint="100자 이하" error={ed.errorOf("name")}>
              <LtInput value={f.name} onChange={(name) => ed.set({ name })} maxLength={100} />
            </Field>
            <Field label="아이콘" hint="로고가 없을 때 보이는 그림" error={ed.errorOf("icon")}>
              <select className="input" value={f.icon} onChange={(e) => ed.set({ icon: e.target.value })}>
                {(schemas?.options.orgIcons ?? [f.icon]).map((icon) => (
                  <option key={icon} value={icon}>
                    {icon}
                  </option>
                ))}
              </select>
            </Field>
            <Field label="로고 이미지" error={ed.errorOf("logoImageId")}>
              <ImageField image={f.logo} onChange={(logo) => ed.set({ logo })} optional spec="배경이 투명한 PNG 권장 (가로형, 높이 120px 이상). 화면에서는 높이 44px로 맞춰 보입니다." />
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
