"use client";

// 하단 회사 정보와 우측 "도입 문의" 버튼. 회사 정보는 사이트 설정(GET /api/public/site) 값이다.
// 배치: 위 줄(로고 · 바로가기 메뉴) → 가운데(슬로건과 회사 정보 줄 | 연락처) → 아래 줄(저작권 · 개인정보처리방침)
import { L, useT } from "./Lang";
import NavLink from "./NavLink";
import { asset } from "@/lib/demo";

const LINKS = [
  { href: "/business/genai", ko: "사업영역", en: "Business" },
  { href: "/solution/arch", ko: "솔루션", en: "Solutions" },
  { href: "/case/glance", ko: "구축사례", en: "References" },
  { href: "/company", ko: "회사소개", en: "Company" },
  { href: "/notice", ko: "공지사항", en: "Notice" },
  { href: "/#contact", ko: "문의하기", en: "Contact" },
];

/** 회사 정보 한 칸: 이름과 값. 값이 비면 칸을 그리지 않는다 */
function Item({ label, value }) {
  if (!value) return null;
  return (
    <span className="ft-it">
      <b>{label}</b>
      {value}
    </span>
  );
}

export default function Footer({ site }) {
  const t = useT();
  return (
    <>
      <footer id="info">
        <div className="wrap">
          <div className="ft-top">
            <NavLink className="ft-logo" href="/">
              {/* eslint-disable-next-line @next/next/no-img-element -- 시안과 같은 크기·동작 유지 */}
              <img src={asset("/assets/images/common/logo-white.png")} alt="FUTURE AI" />
            </NavLink>
            <ul className="ft-nav">
              {LINKS.map((l) => (
                <li key={l.ko}>
                  <NavLink href={l.href}>
                    <L ko={l.ko} en={l.en} />
                  </NavLink>
                </li>
              ))}
            </ul>
          </div>

          <div className="ft-body">
            <div className="ft-info">
              {site.footerSlogan && <p className="ft-slogan">{t(site.footerSlogan)}</p>}
              <p className="ft-row">
                <Item label={<L ko="회사명" en="Company" />} value={t(site.companyName)} />
                <Item label={<L ko="대표이사" en="CEO" />} value={t(site.ceoName)} />
                <Item label={<L ko="사업자등록번호" en="Reg. No." />} value={site.businessRegNo} />
              </p>
              <p className="ft-row">
                <Item label={<L ko="주소" en="Address" />} value={t(site.address)} />
              </p>
              <p className="ft-row">
                <Item label="Fax" value={site.fax} />
                <Item label="E-mail" value={site.contactEmail} />
              </p>
            </div>
            <div className="ft-contact">
              <span className="ft-cl">
                <svg className="i">
                  <use href="#phone" />
                </svg>
                <L ko="대표 전화" en="Call us" />
              </span>
              <strong>{site.tel}</strong>
              <NavLink className="ft-cta" href="/#contact">
                <L ko="도입 문의 남기기" en="Send an inquiry" />
                <span aria-hidden="true">→</span>
              </NavLink>
            </div>
          </div>

          <div className="cp">
            <span>© FUTURE AI. All rights reserved.</span>
            <NavLink href="/#contact">
              <L ko="개인정보처리방침" en="Privacy Policy" />
            </NavLink>
          </div>
        </div>
      </footer>
      <NavLink className="fab" href="/#contact">
        <svg className="i">
          <use href="#chat" />
        </svg>
        <span>
          <L ko="도입 문의" en="Inquiry" />
        </span>
      </NavLink>
    </>
  );
}
