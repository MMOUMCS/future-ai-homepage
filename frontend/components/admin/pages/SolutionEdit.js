"use client";

import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import ContentEditor from "@/components/admin/ContentEditor";
import ImageField from "@/components/admin/ImageField";
import { Field, LtInput, PageHead, useToast } from "@/components/admin/ui";
import { useSchemas } from "@/components/admin/useSchemas";
import { ApiError, adminApi } from "@/lib/admin/api";
import { ltIn, ltOut } from "@/lib/admin/format";

const GROUPS = [
  ["DATA", "데이터 기반"],
  ["AI", "AI 활용"],
  ["SERVICE", "서비스 연계"],
];

const EMPTY = {
  slug: "",
  name: "",
  groupCode: "DATA",
  function: ltIn(),
  background: ltIn(),
  output: ltIn(),
  performance: ltIn(),
  content: {},
  image: null,
  visible: true,
};

const toForm = (s) => ({
  slug: s.slug,
  name: s.name,
  groupCode: s.groupCode,
  function: ltIn(s.function),
  background: ltIn(s.background),
  output: ltIn(s.output),
  performance: ltIn(s.performance),
  content: s.content,
  image: s.image,
  visible: s.visible,
});

export default function SolutionEdit() {
  const { id } = useParams();
  const isNew = id === "new";
  const router = useRouter();
  const toast = useToast();
  const schemas = useSchemas();
  const [form, setForm] = useState(isNew ? EMPTY : null);
  const [errors, setErrors] = useState({});
  const [busy, setBusy] = useState(false);
  const [loadError, setLoadError] = useState("");

  useEffect(() => {
    if (isNew) return;
    adminApi(`/api/admin/solutions/${encodeURIComponent(id)}`)
      .then((s) => setForm(toForm(s)))
      .catch((e) => setLoadError(e.message));
  }, [id, isNew]);

  const set = (patch) => setForm((f) => ({ ...f, ...patch }));
  const err = (name) => errors[name] ?? errors[`${name}.ko`] ?? errors[`${name}.en`];

  async function save(e) {
    e.preventDefault();
    setBusy(true);
    setErrors({});
    try {
      const saved = await adminApi(isNew ? "/api/admin/solutions" : `/api/admin/solutions/${id}`, {
        method: isNew ? "POST" : "PUT",
        body: {
          slug: form.slug,
          name: form.name,
          groupCode: form.groupCode,
          function: ltOut(form.function),
          background: ltOut(form.background),
          output: ltOut(form.output),
          performance: ltOut(form.performance),
          content: form.content,
          imageId: form.image?.id ?? null,
          visible: form.visible,
        },
      });
      toast("저장했습니다. 사이트에 바로 반영됩니다.");
      if (isNew) router.replace(`/admin/solutions/${saved.id}`);
      else setForm(toForm(saved));
    } catch (error) {
      if (error instanceof ApiError) setErrors(error.fieldErrors());
      toast(error.message, true);
    } finally {
      setBusy(false);
    }
  }

  if (loadError) return <p className="empty">{loadError}</p>;
  if (!form || !schemas) return <div className="loading">불러오는 중…</div>;

  return (
    <form onSubmit={save}>
      <PageHead eyebrow="Content · 솔루션" title={isNew ? "솔루션 추가" : form.name}>
        <Link className="btn btn-secondary btn-sm" href="/admin/solutions">
          목록
        </Link>
        <button className="btn btn-primary btn-sm" type="submit" disabled={busy}>
          {busy ? "저장 중…" : "저장"}
        </button>
      </PageHead>
      <div className="panel ed">
        <div className="ed-cols">
          <Field label="제품명" required hint="한/영 공통, 50자 이하" error={err("name")}>
            <input className="input" maxLength={50} value={form.name} onChange={(e) => set({ name: e.target.value })} />
          </Field>
          <Field label="주소 이름" required hint="영문 소문자·숫자·- (예: flux → /solution/flux)" error={err("slug")}>
            <input className="input" maxLength={50} value={form.slug} onChange={(e) => set({ slug: e.target.value })} />
          </Field>
        </div>
        <Field label="분류" required error={err("groupCode")}>
          <select className="input" value={form.groupCode} onChange={(e) => set({ groupCode: e.target.value })}>
            {GROUPS.map(([code, label]) => (
              <option key={code} value={code}>
                {label}
              </option>
            ))}
          </select>
        </Field>
        <Field label="기능 (한 줄)" required hint="100자 이하" error={err("function")}>
          <LtInput value={form.function} onChange={(v) => set({ function: v })} maxLength={100} />
        </Field>
        <Field label="도입 배경" hint="500자 이하" error={err("background")}>
          <LtInput value={form.background} onChange={(v) => set({ background: v })} maxLength={500} multiline rows={2} />
        </Field>
        <div className="ed-cols">
          <Field label="산출물" hint="200자 이하" error={err("output")}>
            <LtInput value={form.output} onChange={(v) => set({ output: v })} maxLength={200} />
          </Field>
          <Field label="성능 지표" hint="200자 이하" error={err("performance")}>
            <LtInput value={form.performance} onChange={(v) => set({ performance: v })} maxLength={200} />
          </Field>
        </div>
        <Field label="제품 이미지" hint="올리지 않으면 시안의 기본 제품 그림이 보입니다." error={err("imageId")}>
          <ImageField image={form.image} onChange={(image) => set({ image })} optional />
        </Field>
        <ContentEditor schema={schemas.solution} value={form.content} onChange={(content) => set({ content })} errors={errors} />
        <label className="ed-check">
          <input type="checkbox" checked={form.visible} onChange={(e) => set({ visible: e.target.checked })} /> 사이트에 보이기
        </label>
      </div>
    </form>
  );
}
