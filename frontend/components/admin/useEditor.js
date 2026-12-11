"use client";

// 모달 편집 공통: 열기·닫기, 저장(POST/PUT), 서버 필드 오류 표시
import { useState } from "react";
import { useToast } from "@/components/admin/ui";
import { ApiError, adminApi } from "@/lib/admin/api";

/**
 * @param {{ url: string, toBody: (form) => object, onSaved: () => void }} options
 *   url: 추가 주소 (수정은 `${url}/${id}`)
 */
export function useEditor({ url, toBody, onSaved }) {
  const toast = useToast();
  const [editing, setEditing] = useState(null); // { id, form }
  const [errors, setErrors] = useState({});
  const [busy, setBusy] = useState(false);

  const open = (id, form) => {
    setErrors({});
    setEditing({ id, form });
  };
  const close = () => setEditing(null);
  const set = (patch) => setEditing((e) => ({ ...e, form: { ...e.form, ...patch } }));

  async function save() {
    setBusy(true);
    setErrors({});
    try {
      await adminApi(editing.id ? `${url}/${editing.id}` : url, {
        method: editing.id ? "PUT" : "POST",
        body: toBody(editing.form),
      });
      toast("저장했습니다. 사이트에 바로 반영됩니다.");
      setEditing(null);
      onSaved();
    } catch (err) {
      if (err instanceof ApiError) setErrors(err.fieldErrors());
      toast(err.message, true);
    } finally {
      setBusy(false);
    }
  }

  /** 필드 오류 (name 또는 name.ko/en) */
  const errorOf = (name) => errors[name] ?? errors[`${name}.ko`] ?? errors[`${name}.en`];

  return { editing, open, close, set, save, busy, errors, errorOf };
}
