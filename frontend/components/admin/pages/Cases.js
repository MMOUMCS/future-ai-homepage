"use client";

// 구축사례 화면의 사업실적과 분류 이름. 메인 화면 카드는 '메인 구축사례 카드' 메뉴에서 따로 관리한다.
import { useCallback, useEffect, useState } from "react";
import ImageField from "@/components/admin/ImageField";
import OrderedPicker from "@/components/admin/OrderedPicker";
import { Field, LtInput, Modal, PageHead, Pager, useToast } from "@/components/admin/ui";
import { useEditor } from "@/components/admin/useEditor";
import { adminApi, query } from "@/lib/admin/api";
import { ltIn, ltOut } from "@/lib/admin/format";

const empty = (categoryCode) => ({
  categoryCode,
  year: new Date().getFullYear(),
  client: ltIn(),
  title: ltIn(),
  summary: ltIn(),
  description: ltIn(),
  period: ltIn(),
  field: ltIn(),
  image: null,
  major: false,
  sortOrder: 0,
  solutionIds: [],
  visible: true,
});
const toForm = (c) => ({
  categoryCode: c.categoryCode,
  year: c.year,
  client: ltIn(c.client),
  title: ltIn(c.title),
  summary: ltIn(c.summary),
  description: ltIn(c.description),
  period: ltIn(c.period),
  field: ltIn(c.field),
  image: c.image,
  major: c.major,
  sortOrder: c.sortOrder,
  solutionIds: c.solutionIds,
  visible: c.visible,
});
const toBody = (f) => ({
  categoryCode: f.categoryCode,
  year: Number(f.year),
  client: ltOut(f.client),
  title: ltOut(f.title),
  summary: ltOut(f.summary),
  description: ltOut(f.description),
  period: ltOut(f.period),
  field: ltOut(f.field),
  imageId: f.image?.id ?? null,
  major: f.major,
  sortOrder: Number(f.sortOrder) || 0,
  solutionIds: f.solutionIds,
  visible: f.visible,
});

function Categories({ categories, onSaved }) {
  const ed = useEditor({
    url: "/api/admin/case-categories",
    toBody: (f) => ({ tag: f.tag, name: ltOut(f.name), description: ltOut(f.description) }),
    onSaved,
  });
  const f = ed.editing?.form;
  return (
    <details className="panel" style={{ marginTop: 16 }}>
      <summary style={{ cursor: "pointer" }}>
        <b>분류 이름 바꾸기</b> <span className="caption muted">분류는 화면 주소에 쓰여 4가지로 고정되어 있습니다.</span>
      </summary>
      <table className="table" style={{ marginTop: 12 }}>
        <tbody>
          {categories.map((c) => (
            <tr key={c.code}>
              <td className="caption">{c.tag}</td>
              <td className="title-cell">{c.name.ko}</td>
              <td className="caption">{c.description.ko}</td>
              <td className="actions">
                <button
                  className="link-btn"
                  type="button"
                  onClick={() => ed.open(c.code, { tag: c.tag, name: ltIn(c.name), description: ltIn(c.description) })}
                >
                  편집
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      <Modal title="분류 편집" open={!!ed.editing} onClose={ed.close} onSubmit={ed.save} busy={ed.busy}>
        {f && (
          <div className="ed">
            <Field label="영문 라벨" required error={ed.errorOf("tag")}>
              <input className="input" maxLength={50} value={f.tag} onChange={(e) => ed.set({ tag: e.target.value })} />
            </Field>
            <Field label="이름" required error={ed.errorOf("name")}>
              <LtInput value={f.name} onChange={(name) => ed.set({ name })} maxLength={100} />
            </Field>
            <Field label="설명" error={ed.errorOf("description")}>
              <LtInput value={f.description} onChange={(description) => ed.set({ description })} maxLength={200} />
            </Field>
          </div>
        )}
      </Modal>
    </details>
  );
}

export default function Cases() {
  const toast = useToast();
  const [filter, setFilter] = useState({ category: "", q: "", page: 0 });
  const [keyword, setKeyword] = useState("");
  const [result, setResult] = useState(null);
  const [categories, setCategories] = useState([]);
  const [solutions, setSolutions] = useState([]);

  const load = useCallback(
    () =>
      adminApi(`/api/admin/cases${query({ category: filter.category, q: filter.q, page: filter.page, size: 20 })}`)
        .then(setResult)
        .catch((e) => toast(e.message, true)),
    [filter, toast],
  );
  const loadCategories = useCallback(() => adminApi("/api/admin/case-categories").then(setCategories).catch(() => {}), []);

  useEffect(() => {
    load();
  }, [load]);
  useEffect(() => {
    loadCategories();
    adminApi("/api/admin/solutions")
      .then((list) => setSolutions(list.map((s) => ({ id: s.id, label: s.name }))))
      .catch(() => {});
  }, [loadCategories]);

  const ed = useEditor({ url: "/api/admin/cases", toBody, onSaved: load });
  const f = ed.editing?.form;
  const categoryName = (code) => categories.find((c) => c.code === code)?.name.ko ?? code;

  async function remove(c) {
    if (!window.confirm(`"${c.title.ko}"을(를) 삭제할까요?`)) return;
    try {
      await adminApi(`/api/admin/cases/${c.id}`, { method: "DELETE" });
      toast("삭제했습니다.");
      load();
    } catch (e) {
      toast(e.message, true);
    }
  }

  return (
    <>
      <PageHead eyebrow="Content" title="구축사례 (사업실적)">
        <button className="btn btn-primary btn-sm" type="button" onClick={() => ed.open(null, empty(filter.category || categories[0]?.code || ""))}>
          + 사업실적 추가
        </button>
      </PageHead>
      <div className="panel">
        <form
          className="toolbar"
          onSubmit={(e) => {
            e.preventDefault();
            setFilter((x) => ({ ...x, q: keyword, page: 0 }));
          }}
        >
          <select className="input" value={filter.category} onChange={(e) => setFilter({ ...filter, category: e.target.value, page: 0 })}>
            <option value="">전체 분류</option>
            {categories.map((c) => (
              <option key={c.code} value={c.code}>
                {c.name.ko}
              </option>
            ))}
          </select>
          <input className="input" placeholder="사업명·기관 검색" maxLength={100} value={keyword} onChange={(e) => setKeyword(e.target.value)} />
          <button className="btn btn-secondary btn-sm" type="submit">
            검색
          </button>
        </form>
        <p className="caption muted">
          구축사례 화면에 최신 연도 순서로 보입니다. 실적 한눈에는 로고 카드, 분류 탭은 로고·사업명·수행 기간 한 줄 목록으로 보입니다. &apos;주요 프로젝트&apos;를 켜면
          주요 프로젝트 탭에도 나옵니다. 메인 화면 카드는 &apos;메인 구축사례 카드&apos; 메뉴에서 따로 관리합니다.
        </p>
        {!result ? (
          <div className="loading">불러오는 중…</div>
        ) : result.items.length ? (
          <>
            <table className="table">
              <thead>
                <tr>
                  <th>로고</th>
                  <th>연도</th>
                  <th>분류</th>
                  <th>사업명</th>
                  <th>적용 솔루션</th>
                  <th>상태</th>
                  <th />
                </tr>
              </thead>
              <tbody>
                {result.items.map((c) => (
                  <tr key={c.id}>
                    <td>
                      {/* eslint-disable-next-line @next/next/no-img-element -- 업로드한 로고를 그대로 보여 준다 */}
                      {c.image ? <img className="thumb logo-thumb" src={c.image.url} alt="" /> : <span className="caption muted">없음</span>}
                    </td>
                    <td>{c.year}</td>
                    <td className="caption nowrap">{categoryName(c.categoryCode)}</td>
                    <td className="title-cell">
                      {c.major && <span className="status new">주요</span>} {c.title.ko}
                      {c.client.ko && <div className="caption muted">{c.client.ko}</div>}
                    </td>
                    <td className="caption">{c.solutions.map((s) => s.name).join(", ")}</td>
                    <td>
                      <span className={`status ${c.visible ? "done" : "off"}`}>{c.visible ? "노출" : "숨김"}</span>
                    </td>
                    <td className="actions">
                      <button className="link-btn" type="button" onClick={() => ed.open(c.id, toForm(c))}>
                        편집
                      </button>
                      <button className="link-btn danger" type="button" onClick={() => remove(c)}>
                        삭제
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            <Pager page={result.page} totalPages={result.totalPages} onChange={(page) => setFilter({ ...filter, page })} />
          </>
        ) : (
          <p className="empty">조건에 맞는 사업실적이 없습니다.</p>
        )}
      </div>
      <Categories categories={categories} onSaved={loadCategories} />

      <Modal title={ed.editing?.id ? "사업실적 편집" : "사업실적 추가"} open={!!ed.editing} onClose={ed.close} onSubmit={ed.save} busy={ed.busy}>
        {f && (
          <div className="ed">
            <div className="ed-cols">
              <Field label="분류" required error={ed.errorOf("categoryCode")}>
                <select className="input" value={f.categoryCode} onChange={(e) => ed.set({ categoryCode: e.target.value })}>
                  {categories.map((c) => (
                    <option key={c.code} value={c.code}>
                      {c.name.ko}
                    </option>
                  ))}
                </select>
              </Field>
              <Field label="연도" required error={ed.errorOf("year")}>
                <input className="input" type="number" min={1900} max={2100} value={f.year} onChange={(e) => ed.set({ year: e.target.value })} />
              </Field>
            </div>
            <Field label="사업명" required error={ed.errorOf("title")}>
              <LtInput value={f.title} onChange={(title) => ed.set({ title })} maxLength={200} />
            </Field>
            <Field label="발주 기관" hint="실적 카드와 주요 프로젝트에 보입니다." error={ed.errorOf("client")}>
              <LtInput value={f.client} onChange={(client) => ed.set({ client })} maxLength={100} />
            </Field>
            <Field label="한 줄 요약" error={ed.errorOf("summary")}>
              <LtInput value={f.summary} onChange={(summary) => ed.set({ summary })} maxLength={300} />
            </Field>
            <Field label="상세 설명" hint="내부 기록용입니다. 지금 구축사례 화면에는 보이지 않습니다." error={ed.errorOf("description")}>
              <LtInput value={f.description} onChange={(description) => ed.set({ description })} maxLength={2000} multiline rows={3} />
            </Field>
            <div className="ed-cols">
              <Field label="수행 기간" hint="예: 2025.03 ~ 2025.12 · 비우면 연도만 보입니다." error={ed.errorOf("period")}>
                <LtInput value={f.period} onChange={(period) => ed.set({ period })} maxLength={100} />
              </Field>
              <Field label="분야" hint="주요 프로젝트에 보입니다. 비우면 분류 이름" error={ed.errorOf("field")}>
                <LtInput value={f.field} onChange={(field) => ed.set({ field })} maxLength={100} />
              </Field>
            </div>
            <Field label="적용 솔루션" hint="화면에 이름은 보이지 않고, 실적 한눈에의 '적용 자사 제품' 수에 쓰입니다." error={ed.errorOf("solutionIds")}>
              <OrderedPicker options={solutions} value={f.solutionIds} onChange={(solutionIds) => ed.set({ solutionIds })} />
            </Field>
            <Field label="발주기관 로고" error={ed.errorOf("imageId")}>
              <ImageField
                image={f.image}
                onChange={(image) => ed.set({ image })}
                optional
                spec="배경이 투명하거나 흰 가로형 로고 PNG 권장 (높이 120px 이상). 화면의 로고 칸 크기에 맞춰 줄여 보입니다."
              />
            </Field>
            <div className="ed-cols">
              <Field label="같은 해 순서" hint="작을수록 먼저" error={ed.errorOf("sortOrder")}>
                <input className="input" type="number" value={f.sortOrder} onChange={(e) => ed.set({ sortOrder: e.target.value })} />
              </Field>
              <div>
                <label className="ed-check">
                  <input type="checkbox" checked={f.major} onChange={(e) => ed.set({ major: e.target.checked })} /> 주요 프로젝트
                </label>
                <label className="ed-check">
                  <input type="checkbox" checked={f.visible} onChange={(e) => ed.set({ visible: e.target.checked })} /> 사이트에 보이기
                </label>
              </div>
            </div>
          </div>
        )}
      </Modal>
    </>
  );
}
