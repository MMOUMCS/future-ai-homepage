// 시안의 전역 스타일. 원본이 같은 선택자를 뒤에서 덮어쓰는 구조라 순서를 바꾸면 화면이 달라진다.
import "@/styles/site/common/scene-placeholders.css";
import "@/styles/site/common/base.css";
import "@/styles/site/common/header.css";
import "@/styles/site/home/hero-legacy.css";
import "@/styles/site/home/partner-ticker.css";
import "@/styles/site/common/section.css";
import "@/styles/site/home/business.css";
import "@/styles/site/home/suite.css";
import "@/styles/site/home/overview.css";
import "@/styles/site/home/cases.css";
import "@/styles/site/home/security.css";
import "@/styles/site/home/process.css";
import "@/styles/site/home/contact.css";
import "@/styles/site/common/footer.css";
import "@/styles/site/common/floating.css";
import "@/styles/site/home/featured.css";
import "@/styles/site/common/reveal.css";
import "@/styles/site/common/responsive.css";
import "@/styles/site/home/business-scroll.css";
import "@/styles/site/home/suite-screen.css";
import "@/styles/site/popup/notice-popup.css";
import "@/styles/site/popup/notice-popup-image.css";
import "@/styles/site/company/01-base.css";
import "@/styles/site/company/02-layout.css";
import "@/styles/site/common/page-shell.css";
import "@/styles/site/home/try.css";
import "@/styles/site/home/v2.css";
import "@/styles/site/home/v16.css";
import "@/styles/site/company/hero.css";
import "@/styles/site/company/06-document.css";
import "@/styles/site/common/header-light.css";

import { Suspense } from "react";
import PageFallback from "@/components/common/PageFallback";
import Footer from "@/components/common/Footer";
import Header from "@/components/common/Header";
import IconSprite from "@/components/common/IconSprite";
import { LangProvider } from "@/components/common/Lang";
import { RouteProvider } from "@/components/common/Route";
import { getSite } from "@/lib/api/public";
import { seoMetadata } from "@/lib/seo";

// 공유 미리보기 이미지 등 절대 주소의 기준. 운영에서는 SITE_URL(예: https://future-ai.example)을 넣는다.
export async function generateMetadata() {
  return {
    metadataBase: new URL(process.env.SITE_URL || "http://localhost:8000"),
    ...(await seoMetadata("default")),
  };
}

export const viewport = {
  width: "device-width",
  initialScale: 1,
};

// 푸터의 회사 정보는 관리자 설정 값이라 요청마다 읽는다
async function SiteFooter() {
  const site = await getSite();
  return <Footer site={site} />;
}

export default function RootLayout({ children }) {
  return (
    // "js" 클래스: 등장 효과(.js .rv) 등 스크립트가 있을 때만 쓰는 스타일의 기준
    <html lang="ko" className="js">
      <body>
        <LangProvider>
          <RouteProvider>
            <IconSprite />
            <Header />
            {/* 공지·팝업 등 요청마다 백엔드에서 읽는 화면이 있어 본문을 Suspense 로 감싼다 (lib/api/server.js) */}
            <main id="top">
              <Suspense fallback={<PageFallback />}>{children}</Suspense>
            </main>
            <Suspense fallback={null}>
              <SiteFooter />
            </Suspense>
          </RouteProvider>
        </LangProvider>
      </body>
    </html>
  );
}
