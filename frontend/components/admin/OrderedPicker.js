"use client";

// 순서가 있는 여러 개 고르기 (예: 사업영역의 관련 솔루션). 고른 순서대로 사이트에 보인다.
import { useState } from "react";

/**
 * @param {{ options: {id: number, label: string}[], value: number[], onChange: (ids: number[]) => void }} props
 */
export default function OrderedPicker({ options, value, onChange }) {
  const [adding, setAdding] = useState("");
  const labelOf = (id) => options.find((o) => o.id === id)?.label ?? `#${id}`;
  const rest = options.filter((o) => !value.includes(o.id));
  const move = (i, delta) => {
    const next = [...value];
    const [moved] = next.splice(i, 1);
    next.splice(i + delta, 0, moved);
    onChange(next);
  };
  return (
    <div className="ed-list">
      {value.map((id, i) => (
        <div className="ed-item-head" key={id}>
          <span>
            {i + 1}. {labelOf(id)}
          </span>
          <button type="button" aria-label="위로" disabled={i === 0} onClick={() => move(i, -1)}>
            ↑
          </button>
          <button type="button" aria-label="아래로" disabled={i === value.length - 1} onClick={() => move(i, 1)}>
            ↓
          </button>
          <button type="button" onClick={() => onChange(value.filter((x) => x !== id))}>
            빼기
          </button>
        </div>
      ))}
      {rest.length > 0 && (
        <div className="btn-row">
          <select className="input" value={adding} onChange={(e) => setAdding(e.target.value)} style={{ maxWidth: 280 }}>
            <option value="">추가할 항목 선택</option>
            {rest.map((o) => (
              <option key={o.id} value={o.id}>
                {o.label}
              </option>
            ))}
          </select>
          <button
            className="btn btn-secondary btn-sm"
            type="button"
            disabled={!adding}
            onClick={() => {
              onChange([...value, Number(adding)]);
              setAdding("");
            }}
          >
            추가
          </button>
        </div>
      )}
    </div>
  );
}
