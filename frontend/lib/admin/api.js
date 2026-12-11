// 관리자 API(/api/admin/**) 호출. 브라우저에서만 쓴다.
// - 세션 쿠키는 같은 사이트라 자동으로 붙는다.
// - 상태를 바꾸는 요청에는 X-XSRF-TOKEN 헤더를 넣는다. 토큰은 /api/admin/auth/csrf 에서 받고, 403이면 새로 받아 한 번 다시 보낸다.
// - 401이면 로그인 화면으로 보낸다.
// - 저장·삭제가 성공하면 사이트 서버 캐시를 비워 바로 반영되게 한다 (lib/api/revalidate.js).
import { refreshPublicCache } from "@/lib/api/revalidate";

export class ApiError extends Error {
  /**
   * @param {number} status
   * @param {string} message 사용자에게 보여 줄 문구 (Problem Details 의 detail)
   * @param {Array<{field: string, message: string}>} errors 입력칸별 오류
   */
  constructor(status, message, errors = []) {
    super(message);
    this.status = status;
    this.errors = errors;
  }

  /** 입력칸 이름 → 오류 문구 */
  fieldErrors() {
    return Object.fromEntries(this.errors.map((e) => [e.field, e.message]));
  }
}

let csrfToken = null;

export async function fetchCsrfToken() {
  const res = await fetch("/api/admin/auth/csrf", { credentials: "same-origin", cache: "no-store" });
  if (!res.ok) throw new ApiError(res.status, "보안 토큰을 받지 못했습니다.");
  csrfToken = (await res.json()).token;
  return csrfToken;
}

export function clearCsrfToken() {
  csrfToken = null;
}

async function send(path, { method, body, formData }) {
  const headers = { Accept: "application/json, application/problem+json" };
  if (method !== "GET") headers["X-XSRF-TOKEN"] = csrfToken ?? (await fetchCsrfToken());
  if (body !== undefined) headers["Content-Type"] = "application/json";
  return fetch(path, {
    method,
    headers,
    credentials: "same-origin",
    cache: "no-store",
    body: formData ?? (body === undefined ? undefined : JSON.stringify(body)),
  });
}

/**
 * @param {string} path 예: /api/admin/notices
 * @param {{ method?: string, body?: any, formData?: FormData, redirectOn401?: boolean }} options
 */
export async function adminApi(path, { method = "GET", body, formData, redirectOn401 = true } = {}) {
  let res;
  try {
    res = await send(path, { method, body, formData });
    if (res.status === 403 && method !== "GET") {
      await fetchCsrfToken();
      res = await send(path, { method, body, formData });
    }
  } catch (e) {
    if (e instanceof ApiError) throw e;
    throw new ApiError(0, "서버에 연결하지 못했습니다. 잠시 후 다시 시도해 주세요.");
  }
  if (res.status === 401 && redirectOn401 && typeof window !== "undefined") {
    clearCsrfToken();
    // 컴포넌트 밖이라 router 를 쓸 수 없다. 세션이 끝났으므로 새로 연다
    // eslint-disable-next-line @next/next/no-location-assign-relative-destination
    window.location.assign(`/admin/login?next=${encodeURIComponent(window.location.pathname + window.location.search)}`);
    throw new ApiError(401, "로그인이 필요합니다.");
  }
  const data = res.status === 204 ? null : await res.json().catch(() => null);
  if (!res.ok) {
    throw new ApiError(res.status, data?.detail || "요청을 처리하지 못했습니다.", data?.errors ?? []);
  }
  if (method !== "GET" && !path.startsWith("/api/admin/auth/")) await refreshSite();
  return data;
}

/** 저장·삭제 뒤 사이트 서버 캐시를 비운다. 실패해도 저장은 끝났으므로 오류로 보지 않는다 (최대 1분 뒤 반영). */
async function refreshSite() {
  try {
    await refreshPublicCache();
  } catch (e) {
    console.warn("site cache refresh failed", e);
  }
}

/** 이미지 업로드 → MediaResponse ({id, url, width, height, ...}) */
export async function uploadImage(file) {
  const formData = new FormData();
  formData.append("file", file);
  return adminApi("/api/admin/media", { method: "POST", formData });
}

export function query(params) {
  const search = new URLSearchParams();
  Object.entries(params).forEach(([k, v]) => {
    if (v !== undefined && v !== null && v !== "") search.set(k, String(v));
  });
  const s = search.toString();
  return s ? `?${s}` : "";
}
