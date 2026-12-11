/** @type {import('next').NextConfig} */

// 개발 서버(npm run dev)에서만 /api, /uploads 요청을 로컬 백엔드로 넘긴다.
// Docker Compose·운영 환경에서는 Nginx가 같은 경로를 백엔드로 라우팅하므로 rewrite가 필요 없다.
const devBackendUrl = process.env.DEV_BACKEND_URL || "http://localhost:8080";
const isDev = process.env.NODE_ENV === "development";

const nextConfig = {
  output: "standalone",
  cacheComponents: true,
  partialPrefetching: true,
  turbopack: {
    rules: {
      // 서브 화면(사업영역·솔루션·구축사례·공지사항) 스타일은 섀도 DOM 안에 <style>로 넣기 위해 문자열로 불러온다.
      "*.shadow.css": { type: "raw" },
    },
  },
  async rewrites() {
    if (!isDev) return [];
    return [
      { source: "/api/:path*", destination: `${devBackendUrl}/api/:path*` },
      { source: "/uploads/:path*", destination: `${devBackendUrl}/uploads/:path*` },
    ];
  },
};

export default nextConfig;
