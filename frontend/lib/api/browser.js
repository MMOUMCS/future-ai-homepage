// 브라우저(클라이언트 컴포넌트)에서 부르는 공개 API. 같은 사이트의 /api 로 보내면 Nginx(개발 서버는 next rewrite)가 백엔드로 넘긴다.

/** 쿼리 문자열. 빈 값은 뺀다. */
export function query(params) {
  const search = new URLSearchParams();
  Object.entries(params).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== "") search.set(key, String(value));
  });
  const text = search.toString();
  return text ? `?${text}` : "";
}

/** GET /api/public/notices?q=&page=&size= (공지 목록 페이지 이동·검색) */
export async function listNotices({ q = "", page = 0, size = 10 } = {}) {
  const res = await fetch(`/api/public/notices${query({ q, page, size })}`, { headers: { Accept: "application/json" } });
  if (!res.ok) throw new Error(`notices ${res.status}`);
  const result = await res.json();
  // 글이 없어도 1페이지로 보여 준다 (화면의 페이지 버튼 계산용)
  return { ...result, totalPages: Math.max(1, result.totalPages) };
}

/**
 * POST /api/public/inquiries
 * @param {object} request InquiryCreateRequest
 * @returns {Promise<{ ok: true } | { ok: false, status: number, errors: Array<{field: string, message: string}> }>}
 */
export async function createInquiry(request) {
  try {
    const res = await fetch("/api/public/inquiries", {
      method: "POST",
      headers: { "Content-Type": "application/json", Accept: "application/problem+json, application/json" },
      body: JSON.stringify(request),
    });
    if (res.status === 202) return { ok: true };
    const problem = await res.json().catch(() => ({}));
    return { ok: false, status: res.status, errors: problem.errors ?? [] };
  } catch {
    return { ok: false, status: 0, errors: [] };
  }
}
