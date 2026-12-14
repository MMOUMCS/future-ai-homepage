// 디자인 데모(정적 사이트)용 고정 데이터 만들기.
// 로컬에서 띄운 백엔드의 공개 API(/api/public/**) 응답을 frontend/demo/public-api.json 하나로 저장한다.
// 데모 빌드(scripts/demo/build.sh)는 백엔드 없이 이 파일만 읽는다.
//
// 사용법: 백엔드 실행 후  node scripts/demo/snapshot-public-api.mjs [백엔드주소, 기본 http://localhost:8080]
import { writeFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";

const BASE = process.argv[2] || "http://localhost:8080";
const OUT = fileURLToPath(new URL("../../frontend/demo/public-api.json", import.meta.url));

const PAGE_KEYS = ["home", "company", "business", "solution", "case", "notice"];
const SEO_KEYS = ["default", "home", "company", "business", "solution", "case", "notice", "contact"];

async function get(path) {
  const res = await fetch(`${BASE}${path}`, { headers: { Accept: "application/json" } });
  if (!res.ok) throw new Error(`${res.status} ${path}`);
  return res.json();
}

const data = {};
async function save(path) {
  data[path] = await get(path);
  return data[path];
}

await save("/api/public/site");
for (const key of PAGE_KEYS) await save(`/api/public/pages/${key}/sections`);
for (const key of SEO_KEYS) await save(`/api/public/seo/${key}`);
await save("/api/public/partners");
await save("/api/public/company/history");
for (const area of await save("/api/public/business-areas")) await save(`/api/public/business-areas/${area.slug}`);
for (const s of await save("/api/public/solutions")) await save(`/api/public/solutions/${s.slug}`);
for (const c of await save("/api/public/case-categories")) await save(`/api/public/cases?category=${c.code}`);
await save("/api/public/cases");
await save("/api/public/home-cases?kind=MAJOR");
await save("/api/public/home-cases?kind=FEATURED");

// 공지: 목록은 전체를 한 번에 받아 두고 데모에서 검색·페이지를 나눈다. 상세는 글마다 저장한다.
const notices = await get("/api/public/notices?size=100");
data["/api/public/notices#all"] = notices.items;
for (const n of notices.items) {
  const detail = await get(`/api/public/notices/${n.id}`);
  // 상세를 읽으면 조회수가 오르므로 목록의 값으로 맞춘다
  data[`/api/public/notices/${n.id}`] = { ...detail, viewCount: n.viewCount };
}
// 팝업은 데모에서 띄우지 않는다
data["/api/public/popups"] = [];

await writeFile(OUT, `${JSON.stringify(data, null, 2)}\n`);
console.log(`saved ${Object.keys(data).length} responses → ${OUT}`);
