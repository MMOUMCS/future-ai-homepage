/** @type {import('next').NextConfig} */

// 개발 서버(npm run dev)에서만 /api, /uploads 요청을 로컬 백엔드로 넘긴다.
// Docker Compose·운영 환경에서는 Nginx가 같은 경로를 백엔드로 라우팅하므로 rewrite가 필요 없다.
const devBackendUrl = process.env.DEV_BACKEND_URL || "http://localhost:8080";
const isDev = process.env.NODE_ENV === "development";

// 디자인 데모(GitHub Pages 정적 사이트): scripts/demo/build.sh 가 NEXT_PUBLIC_DEMO=1 로 빌드한다.
// 백엔드 없이 저장된 값(demo/public-api.json)으로 모든 화면을 HTML로 만들고, 저장소 하위 경로에 맞춘다.
const isDemo = process.env.NEXT_PUBLIC_DEMO === "1";
const basePath = process.env.NEXT_PUBLIC_BASE_PATH || "";

const nextConfig = {
  output: isDemo ? "export" : "standalone",
  ...(isDemo && { basePath, trailingSlash: true, images: { unoptimized: true } }),
  cacheComponents: !isDemo,
  partialPrefetching: !isDemo,
  turbopack: {
    rules: {
      // 서브 화면(사업영역·솔루션·구축사례·공지사항) 스타일은 섀도 DOM 안에 <style>로 넣기 위해 문자열로 불러온다.
      "*.shadow.css": { type: "raw" },
    },
  },
  ...(!isDemo && {
    async rewrites() {
      if (!isDev) return [];
      return [
        { source: "/api/:path*", destination: `${devBackendUrl}/api/:path*` },
        { source: "/uploads/:path*", destination: `${devBackendUrl}/uploads/:path*` },
      ];
    },
  }),
};

export default nextConfig;
