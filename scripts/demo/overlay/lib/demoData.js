// [디자인 데모 전용] scripts/demo/build.sh 가 frontend/lib/demoData.js 대신 넣는다.
import snapshot from "@/demo/public-api.json";

export async function loadSnapshot() {
  return snapshot;
}
