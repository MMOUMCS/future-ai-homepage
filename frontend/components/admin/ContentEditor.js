"use client";

// JSON 콘텐츠 편집기. 서버가 내려 준 구조 정의(ContentSchema)대로 입력 칸을 그린다.
// - LT: 한/영 칸, TEXT·LINK: 한 줄 칸, IMAGE: 이미지 올리기, ICON: 고르기, OBJECT: 묶음, LIST: 추가·삭제·순서 바꾸기
// - 이미지 칸(imageId, xxxImageId)은 값으로 id를 저장하고, 미리보기용으로 옆 키(image, xxxImage)에 이미지 정보를 둔다.
//   서버는 정의에 없는 키를 버리므로 미리보기 값은 저장되지 않는다.
// - 오류는 서버 응답의 경로(예: content.items[0].title.ko)로 해당 칸 아래에 보여 준다.
import ImageField from "@/components/admin/ImageField";
import { Field, LtInput } from "@/components/admin/ui";

const imagePreviewKey = (key) => key.slice(0, -2);

/** 이 경로(또는 그 아래 ko/en)에 걸린 오류 메시지 */
function errorAt(errors, path) {
  return errors?.[path] ?? errors?.[`${path}.ko`] ?? errors?.[`${path}.en`];
}

/** 목록에 새로 넣을 빈 항목 */
function emptyOf(schema) {
  if (schema.kind === "OBJECT") return {};
  if (schema.kind === "LT") return { ko: "", en: "" };
  return "";
}

function hintOf(schema) {
  if (schema.kind === "LT" || schema.kind === "TEXT") {
    const parts = [];
    if (schema.max) parts.push(`${schema.max}자 이하`);
    if (schema.kind === "LT" && schema.multiline) parts.push("줄바꿈 가능, **글자** 는 강조색");
    return parts.join(" · ");
  }
  if (schema.kind === "LINK") return "사이트 안 주소(/로 시작) 또는 https:// 주소";
  return undefined;
}

/** 객체의 칸들 */
function ObjectFields({ schema, value, onChange, path, errors, options }) {
  const v = value ?? {};
  return schema.fields.map((field) => {
    const fieldPath = path ? `${path}.${field.key}` : field.key;
    const set = (next) => onChange({ ...v, [field.key]: next });
    if (field.kind === "IMAGE") {
      const previewKey = imagePreviewKey(field.key);
      return (
        <Field key={field.key} label={field.label} error={errorAt(errors, fieldPath)}>
          <ImageField
            optional
            image={v[field.key] ? (v[previewKey] ?? { id: v[field.key], url: "" }) : null}
            onChange={(image) => onChange({ ...v, [field.key]: image?.id ?? null, [previewKey]: image })}
          />
        </Field>
      );
    }
    if (field.kind === "OBJECT") {
      return (
        <fieldset className="ed-group" key={field.key}>
          <legend>{field.label}</legend>
          <ObjectFields schema={field} value={v[field.key]} onChange={set} path={fieldPath} errors={errors} options={options} />
        </fieldset>
      );
    }
    if (field.kind === "LIST") {
      return (
        <ListField key={field.key} schema={field} value={v[field.key]} onChange={set} path={fieldPath} errors={errors} options={options} />
      );
    }
    return (
      <Field key={field.key} label={field.label} required={field.required} hint={hintOf(field)} error={errorAt(errors, fieldPath)}>
        <ScalarInput schema={field} value={v[field.key]} onChange={set} />
      </Field>
    );
  });
}

function ScalarInput({ schema, value, onChange }) {
  if (schema.kind === "LT") {
    const lt = typeof value === "string" ? { ko: value, en: "" } : (value ?? { ko: "", en: "" });
    return <LtInput value={lt} onChange={onChange} multiline={schema.multiline} rows={2} maxLength={schema.max || undefined} />;
  }
  if (schema.kind === "ICON") {
    return (
      <select className="input" value={value ?? ""} onChange={(e) => onChange(e.target.value)}>
        <option value="">선택</option>
        {schema.options.map((o) => (
          <option key={o} value={o}>
            {o}
          </option>
        ))}
      </select>
    );
  }
  return (
    <input
      className="input"
      maxLength={schema.max || 500}
      value={value ?? ""}
      onChange={(e) => onChange(e.target.value)}
      placeholder={schema.kind === "LINK" ? "/contact" : undefined}
    />
  );
}

function ListField({ schema, value, onChange, path, errors, options }) {
  const items = Array.isArray(value) ? value : [];
  const item = schema.item;
  const max = schema.maxItems || Infinity;
  const update = (i, next) => onChange(items.map((x, j) => (j === i ? next : x)));
  const move = (i, delta) => {
    const next = [...items];
    const [moved] = next.splice(i, 1);
    next.splice(i + delta, 0, moved);
    onChange(next);
  };
  const listError = errors?.[path];
  return (
    <fieldset className="ed-group">
      <legend>
        {schema.label} <span className="muted">({items.length}{schema.maxItems ? `/${schema.maxItems}` : ""})</span>
      </legend>
      {listError && <p className="err-text">{listError}</p>}
      <div className="ed-list">
        {items.map((x, i) => {
          const itemPath = `${path}[${i}]`;
          return (
            <div className="ed-item" key={i}>
              <div className="ed-item-head">
                <span>
                  {schema.label} {i + 1}
                </span>
                <button type="button" aria-label="위로" disabled={i === 0} onClick={() => move(i, -1)}>
                  ↑
                </button>
                <button type="button" aria-label="아래로" disabled={i === items.length - 1} onClick={() => move(i, 1)}>
                  ↓
                </button>
                <button type="button" onClick={() => onChange(items.filter((_, j) => j !== i))}>
                  삭제
                </button>
              </div>
              {item.kind === "OBJECT" ? (
                <ObjectFields schema={item} value={x} onChange={(next) => update(i, next)} path={itemPath} errors={errors} options={options} />
              ) : (
                <Field label="" error={errorAt(errors, itemPath)} hint={hintOf(item)}>
                  <ScalarInput schema={item} value={x} onChange={(next) => update(i, next)} />
                </Field>
              )}
            </div>
          );
        })}
      </div>
      {items.length < max && (
        <button className="btn btn-secondary btn-sm ed-add" type="button" onClick={() => onChange([...items, emptyOf(item)])}>
          + {schema.label} 추가
        </button>
      )}
    </fieldset>
  );
}

/**
 * @param {{ schema: object, value: object, onChange: (v: object) => void, path?: string, errors?: Record<string,string> }} props
 *   path: 서버 오류 경로의 앞부분 (섹션·솔루션·사업영역 모두 "content")
 */
export default function ContentEditor({ schema, value, onChange, path = "content", errors }) {
  return (
    <div className="ed">
      {schema.help && <p className="caption muted">{schema.help}</p>}
      <ObjectFields schema={schema} value={value} onChange={onChange} path={path} errors={errors} />
    </div>
  );
}
