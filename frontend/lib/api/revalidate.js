"use server";

// 관리자가 내용을 저장한 뒤 사이트 서버 캐시(lib/api/server.js)를 바로 비우는 서버 액션.
// 누구나 부를 수 있는 주소이므로, 보낸 사람의 세션 쿠키로 백엔드에 관리자 로그인 여부를 확인한 뒤에만 비운다.
import { updateTag } from "next/cache";
import { cookies } from "next/headers";
import { BACKEND_URL, PUBLIC_CACHE_TAG } from "./server";

/** @returns {Promise<boolean>} 비웠으면 true */
export async function refreshPublicCache() {
  const cookie = (await cookies()).toString();
  if (!cookie) return false;
  const res = await fetch(`${BACKEND_URL}/api/admin/auth/me`, {
    cache: "no-store",
    headers: { Accept: "application/json", Cookie: cookie },
    signal: AbortSignal.timeout(5_000),
  }).catch(() => null);
  if (!res?.ok) return false;
  updateTag(PUBLIC_CACHE_TAG);
  return true;
}
