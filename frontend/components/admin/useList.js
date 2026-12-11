"use client";

// 관리자 목록 화면 공통: 불러오기, 순서 바꾸기, 삭제
import { useCallback, useEffect, useState } from "react";
import { useToast } from "@/components/admin/ui";
import { adminApi } from "@/lib/admin/api";

/**
 * @param {string} url 목록 API (예: /api/admin/partners)
 * @param {{ orderUrl?: string, deleteUrl?: (row) => string }} [options]
 */
export function useList(url, { orderUrl, deleteUrl } = {}) {
  const toast = useToast();
  const [rows, setRows] = useState(null);

  const reload = useCallback(
    () =>
      adminApi(url)
        .then(setRows)
        .catch((e) => toast(e.message, true)),
    [url, toast],
  );

  useEffect(() => {
    reload();
  }, [reload]);

  async function move(index, delta) {
    const ids = rows.map((r) => r.id);
    const [moved] = ids.splice(index, 1);
    ids.splice(index + delta, 0, moved);
    try {
      await adminApi(orderUrl, { method: "PUT", body: { ids } });
    } catch (e) {
      toast(e.message, true);
    }
    reload();
  }

  async function remove(row, name) {
    if (!window.confirm(`"${name}"을(를) 삭제할까요?`)) return;
    try {
      await adminApi(deleteUrl ? deleteUrl(row) : `${url.split("?")[0]}/${row.id}`, { method: "DELETE" });
      toast("삭제했습니다.");
      reload();
    } catch (e) {
      toast(e.message, true);
    }
  }

  return { rows, reload, move, remove };
}

/** 위·아래 순서 버튼 */
export function OrderButtons({ index, count, onMove }) {
  return (
    <span className="order-btns">
      <button type="button" aria-label="위로" disabled={index === 0} onClick={() => onMove(index, -1)}>
        ↑
      </button>
      <button type="button" aria-label="아래로" disabled={index === count - 1} onClick={() => onMove(index, 1)}>
        ↓
      </button>
    </span>
  );
}
