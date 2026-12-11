"use client";

import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import ContentEditor from "@/components/admin/ContentEditor";
import ImageField from "@/components/admin/ImageField";
import OrderedPicker from "@/components/admin/OrderedPicker";
import { Field, LtInput, PageHead, useToast } from "@/components/admin/ui";
import { useSchemas } from "@/components/admin/useSchemas";
import { ApiError, adminApi } from "@/lib/admin/api";
import { ltIn, ltOut } from "@/lib/admin/format";

const TEXTS = [
  ["name", "이름 (탭)", 100, false, true],
  ["eyebrow", "작은 제목", 100, false, false],
  ["title", "제목", 200, false, false],
  ["lead", "소개 문구 (상단)", 500, true, false],
  ["overview", "서비스 개요", 1000, true, false],
];

const EMPTY = {
  slug: "",
  ...Object.fromEntries(TEXTS.map(([key]) => [key, ltIn()])),
  bannerImage: null,
  heroImage: null,
  content: {},
  solutionIds: [],
  visible: true,
};

const toForm = (a) => ({
  slug: a.slug,
  ...Object.fromEntries(TEXTS.map(([key]) => [key, ltIn(a[key])])),
  bannerImage: a.bannerImage,
  heroImage: a.heroImage,
  content: a.content,
  solutionIds: a.solutionIds,
  visible: a.visible,
});

export default function BusinessAreaEdit() {
  const { id } = useParams();
  const isNew = id === "new";
  const router = useRouter();
  const toast = useToast();
  const schemas = useSchemas();
  const [form, setForm] = useState(isNew ? EMPTY : null);
  const [solutions, setSolutions] = useState([]);
  const [errors, setErrors] = useState({});
  const [busy, setBusy] = useState(false);
  const [loadError, setLoadError] = useState("");

  useEffect(() => {
    adminApi("/api/admin/solutions")
      .then((list) => setSolutions(list.map((s) => ({ id: s.id, label: s.name }))))
      .catch(() => {});
    if (isNew) return;
    adminApi(`/api/admin/business-areas/${encodeURIComponent(id)}`)
      .then((a) => setForm(toForm(a)))
      .catch((e) => setLoadError(e.message));
  }, [id, isNew]);

  const set = (patch) => setForm((f) => ({ ...f, ...patch }));
  const err = (name) => errors[name] ?? errors[`${name}.ko`] ?? errors[`${name}.en`];

  async function save(e) {
    e.preventDefault();
    setBusy(true);
    setErrors({});
    try {
      const saved = await adminApi(isNew ? "/api/admin/business-areas" : `/api/admin/business-areas/${id}`, {
        method: isNew ? "POST" : "PUT",
        body: {
          slug: form.slug,
          ...Object.fromEntries(TEXTS.map(([key]) => [key, ltOut(form[key])])),
          bannerImageId: form.bannerImage?.id ?? null,
          heroImageId: form.heroImage?.id ?? null,
          content: form.content,
          solutionIds: form.solutionIds,
          visible: form.visible,
        },
      });
      toast("저장했습니다. 사이트에 바로 반영됩니다.");
      if (isNew) router.replace(`/admin/business-areas/${saved.id}`);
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
      <PageHead eyebrow="Content · 사업영역" title={isNew ? "사업영역 추가" : form.name.ko}>
        <Link className="btn btn-secondary btn-sm" href="/admin/business-areas">
          목록
        </Link>
        <button className="btn btn-primary btn-sm" type="submit" disabled={busy}>
          {busy ? "저장 중…" : "저장"}
        </button>
      </PageHead>
      <div className="panel ed">
        <Field label="주소 이름" required hint="영문 소문자·숫자·- (예: genai → /business/genai)" error={err("slug")}>
          <input className="input" maxLength={50} value={form.slug} onChange={(e) => set({ slug: e.target.value })} />
        </Field>
        {TEXTS.map(([key, label, max, multiline, required]) => (
          <Field key={key} label={label} required={required} hint={`${max}자 이하`} error={err(key)}>
            <LtInput value={form[key]} onChange={(v) => set({ [key]: v })} maxLength={max} multiline={multiline} rows={3} />
          </Field>
        ))}
        <Field
          label="상단 사진"
          hint="이 영역 화면 맨 위의 큰 사진입니다. 올리지 않으면 [화면 문구] › 사업영역 상단의 공통 사진이, 그것도 없으면 기본 사진이 보입니다."
          error={err("heroImageId")}
        >
          <ImageField image={form.heroImage} onChange={(heroImage) => set({ heroImage })} optional spec="가로형 사진(예: 1920×800px)" />
        </Field>
        <Field
          label="개요 사진"
          hint="개요 기본 그림이 있는 영역(생성형 AI·데이터 플랫폼·AI 데이터·예측·AX)은 그림이 보이고, 이 사진은 기본 그림이 없는 영역에서만 보입니다."
          error={err("bannerImageId")}
        >
          <ImageField image={form.bannerImage} onChange={(bannerImage) => set({ bannerImage })} optional spec="가로형 사진(예: 1920×800px)" />
        </Field>
        <ContentEditor schema={schemas.businessArea} value={form.content} onChange={(content) => set({ content })} errors={errors} />
        <Field label="관련 솔루션" hint="고른 순서대로 보입니다." error={err("solutionIds")}>
          <OrderedPicker options={solutions} value={form.solutionIds} onChange={(solutionIds) => set({ solutionIds })} />
        </Field>
        <label className="ed-check">
          <input type="checkbox" checked={form.visible} onChange={(e) => set({ visible: e.target.checked })} /> 사이트에 보이기
        </label>
      </div>
    </form>
  );
}
