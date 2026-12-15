// [디자인 데모 전용] scripts/demo/build.sh 가 빌드할 때 frontend/lib/api/server.js 대신 넣는다.
// 정적 export 는 cacheComponents("use cache", connection)를 쓸 수 없으므로, 백엔드 대신 저장된 값(demo/public-api.json)을 읽는다.
// 함수 이름과 동작(404 → ApiNotFoundError)은 원본과 같게 둔다.
import { demoGet } from "@/lib/demo";

export const BACKEND_URL = "";
export const PUBLIC_CACHE_TAG = "public";

export class ApiNotFoundError extends Error {}

export async function skipPrerenderAtBuild() {}

async function get(path) {
  const result = await demoGet(path);
  if (result.notFound) throw new ApiNotFoundError(path);
  return result.data;
}

export const backendGet = get;
export const backendGetFresh = get;
