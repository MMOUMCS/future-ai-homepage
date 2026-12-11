"use client";

// 서버의 콘텐츠 구조 정의와 고를 수 있는 아이콘·배경 이름 (GET /api/admin/content-schemas). 한 번만 불러온다.
import { useEffect, useState } from "react";
import { adminApi } from "@/lib/admin/api";

let cached = null;

export function useSchemas() {
  const [schemas, setSchemas] = useState(cached);
  useEffect(() => {
    if (cached) return;
    adminApi("/api/admin/content-schemas")
      .then((s) => {
        cached = s;
        setSchemas(s);
      })
      .catch(() => {});
  }, []);
  return schemas;
}
