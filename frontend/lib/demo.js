// 디자인 데모(GitHub Pages 정적 사이트) 모드.
// DEMO 빌드(scripts/demo/build.sh)에서만 켜지고, 운영 빌드에서는 아무 일도 하지 않는다.
// - 백엔드 대신 demo/public-api.json (공개 API 응답을 저장해 둔 값)을 읽는다.
// - 저장소 하위 경로(예: /future-ai-homepage)에 올리므로 public 폴더 그림 주소 앞에 그 경로를 붙인다.
// 저장 값(demo/public-api.json)은 데모 빌드에서만 lib/demoData.js 를 바꿔 넣어 읽는다 (운영 번들에 섞이지 않도록).
import { loadSnapshot } from "./demoData";

export const IS_DEMO = process.env.NEXT_PUBLIC_DEMO === "1";
export const BASE_PATH = process.env.NEXT_PUBLIC_BASE_PATH || "";

/** public 폴더 주소(/assets/...)에 배포 하위 경로를 붙인다. 운영(하위 경로 없음)에서는 그대로. */
export function asset(url) {
  return BASE_PATH && typeof url === "string" && url.startsWith("/") && !url.startsWith("//") && !url.startsWith(`${BASE_PATH}/`)
    ? `${BASE_PATH}${url}`
    : url;
}

/** location.pathname 등에 붙은 배포 하위 경로를 뗀다 */
export function stripBasePath(pathname) {
  if (!BASE_PATH) return pathname;
  if (pathname === BASE_PATH) return "/";
  return pathname.startsWith(`${BASE_PATH}/`) ? pathname.slice(BASE_PATH.length) : pathname;
}

/** 공지 목록: 백엔드와 같은 규칙(제목 검색, 고정 글 먼저, 게시일 최신순)으로 저장된 전체 목록을 나눈다 */
export async function demoNotices({ q = "", page = 0, size = 10 } = {}) {
  const snapshot = await loadSnapshot();
  const keyword = String(q).trim().toLowerCase();
  const all = (snapshot["/api/public/notices#all"] ?? []).filter(
    (n) => !keyword || n.title.ko.toLowerCase().includes(keyword) || (n.title.en ?? "").toLowerCase().includes(keyword),
  );
  const totalPages = Math.ceil(all.length / size);
  return { items: all.slice(page * size, page * size + size), page, size, totalElements: all.length, totalPages };
}

/** 데모용 공개 API GET. 저장된 값이 없으면 { notFound: true } */
export async function demoGet(path) {
  const snapshot = await loadSnapshot();
  const url = new URL(path, "http://demo");
  if (url.pathname === "/api/public/notices") {
    const p = url.searchParams;
    return { data: await demoNotices({ q: p.get("q") ?? "", page: Number(p.get("page") ?? 0), size: Number(p.get("size") ?? 10) }) };
  }
  return path in snapshot ? { data: structuredClone(snapshot[path]) } : { notFound: true };
}

/** 데모에서 미리 만들 상세 화면 주소 값 (generateStaticParams) */
export const demoParams = {
  business: async () => (await loadSnapshot())["/api/public/business-areas"].map((a) => ({ slug: a.slug })),
  solution: async () =>
    ["arch", "suite", "products", ...(await loadSnapshot())["/api/public/solutions"].map((s) => s.slug)].map((slug) => ({ slug })),
  notice: async () => ((await loadSnapshot())["/api/public/notices#all"] ?? []).map((n) => ({ id: String(n.id) })),
};
