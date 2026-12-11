// 서버 컴포넌트에서 백엔드 공개 API를 부르는 도우미.
// Docker·운영에서는 BACKEND_INTERNAL_URL(http://backend:8080)로 직접 부르고, 로컬 개발은 localhost:8080 을 쓴다.
//
// 읽은 값은 Next.js 서버 캐시("use cache")에 잠시 두어 화면 이동이 바로 보이게 한다 (docs/decisions/0007).
// - 관리자가 저장하면 캐시를 바로 비운다 (lib/api/revalidate.js 의 refreshPublicCache, 태그 "public").
// - 그 신호가 빠져도 최대 REVALIDATE_SECONDS 뒤에는 새 값을 읽는다.
// - 빌드할 때는 백엔드가 없으므로 connection() 으로 미리 그리기를 멈춘다. 실제 요청은 접속 시에만 일어난다.
// - 요청마다 새로 읽어야 하는 값(공지 상세의 조회수, 팝업 노출 시간)은 backendGetFresh 를 쓴다.
import { cacheLife, cacheTag } from "next/cache";
import { connection } from "next/server";

export const BACKEND_URL = process.env.BACKEND_INTERNAL_URL || "http://localhost:8080";

export const PUBLIC_CACHE_TAG = "public";
const REVALIDATE_SECONDS = 60;

export class ApiNotFoundError extends Error {}

const isBuild = process.env.NEXT_PHASE === "phase-production-build";

/** 빌드 중이면 미리 그리기를 여기서 멈춘다. try/catch 로 감싼 호출은 이 함수를 catch 밖에서 먼저 부른다. */
export async function skipPrerenderAtBuild() {
  if (isBuild) await connection();
}

async function fetchJson(path) {
  const res = await fetch(`${BACKEND_URL}${path}`, {
    cache: "no-store",
    headers: { Accept: "application/json" },
    signal: AbortSignal.timeout(10_000),
  });
  if (res.status === 404) return { notFound: true };
  if (!res.ok) throw new Error(`Backend ${res.status} for ${path}`);
  return { data: await res.json() };
}

// 404도 캐시한다(없는 주소를 반복해서 부르지 않도록). 오류는 캐시하지 않는다.
async function cachedFetchJson(path) {
  "use cache";
  cacheTag(PUBLIC_CACHE_TAG);
  cacheLife({ stale: 30, revalidate: REVALIDATE_SECONDS, expire: 3600 });
  return fetchJson(path);
}

function unwrap(result, path) {
  if (result.notFound) throw new ApiNotFoundError(path);
  return result.data;
}

/**
 * GET 요청을 보내고 JSON을 돌려준다 (서버 캐시 사용). 404면 ApiNotFoundError, 그 밖의 실패는 Error.
 * @param {string} path 예: /api/public/site
 */
export async function backendGet(path) {
  await skipPrerenderAtBuild();
  return unwrap(await cachedFetchJson(path), path);
}

/** 캐시 없이 요청마다 읽는다. 이 값을 쓰는 부분은 <Suspense> 안에서 그린다. */
export async function backendGetFresh(path) {
  await connection();
  return unwrap(await fetchJson(path), path);
}
