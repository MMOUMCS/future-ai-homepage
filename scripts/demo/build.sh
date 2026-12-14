#!/usr/bin/env bash
# 디자인 데모(GitHub Pages 정적 사이트) 빌드.
# frontend 를 임시 폴더에 복사해 관리자 화면(app/(admin), 서버 액션)을 빼고, 저장된 공개 API 값으로 정적 export 한다.
# 원본 frontend 폴더는 바꾸지 않는다. 결과: frontend/out-demo/
#
# 사용법: scripts/demo/build.sh [배포 하위 경로, 기본 /future-ai-homepage]   (루트 배포는 "")
set -euo pipefail

ROOT="$(cd "$(dirname "$0")/../.." && pwd)"
SRC="$ROOT/frontend"
BASE_PATH="${1-/future-ai-homepage}"
# frontend 안에 두어 node_modules 와 잠금 파일(package-lock.json)을 그대로 쓴다 (Turbopack 작업 루트 = frontend)
WORK="$SRC/.demo-build"
rm -rf "$WORK" && mkdir -p "$WORK"
trap 'rm -rf "$WORK"' EXIT

if [ ! -d "$SRC/node_modules" ]; then
  (cd "$SRC" && npm ci --no-audit --no-fund)
fi

# 관리자 화면과 관리자 전용 코드는 서버가 필요하므로 데모에서 뺀다
tar -C "$SRC" \
  --exclude=./node_modules --exclude=./.next --exclude=./out --exclude=./out-demo --exclude=./.demo-build --exclude=./package-lock.json \
  --exclude='./app/(admin)' --exclude=./components/admin --exclude=./lib/admin \
  --exclude=./lib/api/revalidate.js --exclude=./styles/admin \
  -cf - . | tar -C "$WORK" -xf -

# 정적 export 는 cacheComponents 를 쓸 수 없다: 서버 캐시를 쓰는 파일을 데모용으로 바꾸고, 그 기능의 설정(instant)을 뺀다
cp -R "$ROOT/scripts/demo/overlay/." "$WORK/"
grep -rl --include=page.js '^export const instant = false;' "$WORK/app" | xargs -r sed -i '/^export const instant = false;$/d'

(cd "$WORK" && NEXT_PUBLIC_DEMO=1 NEXT_PUBLIC_BASE_PATH="$BASE_PATH" npx next build)

# GitHub Pages 가 _next 폴더를 무시하지 않도록 한다
touch "$WORK/out/.nojekyll"
rm -rf "$SRC/out-demo"
cp -R "$WORK/out" "$SRC/out-demo"
echo "demo site → $SRC/out-demo (base path: ${BASE_PATH:-/})"
