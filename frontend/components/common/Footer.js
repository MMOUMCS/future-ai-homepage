"use client";

// 하단 회사 정보와 우측 "도입 문의" 버튼. 회사 정보는 사이트 설정(GET /api/public/site) 값이다.
// (시안 partials/common/footer.html, floating-nav.html)
import { L, useT } from "./Lang";
import NavLink from "./NavLink";
import { asset } from "@/lib/demo";

export default function Footer({ site }) {
  const t = useT();
  return (
    <>
      <footer id="info">
        <div className="wrap">
          <div className="fg">
            <div>
              {/* eslint-disable-next-line @next/next/no-img-element -- 시안과 같은 크기·동작 유지 */}
              <img src={asset("/assets/images/common/logo-white.png")} alt="FUTURE AI" />
              <br />
              <span>{t(site.footerSlogan)}</span>
            </div>
            <div>
              <h5>
                <svg className="i">
                  <use href="#bldg" />
                </svg>
                Company
              </h5>
              <ul>
                <li>
                  <b>
                    <L ko="회사명" en="Company" />
                  </b>
                  {t(site.companyName)}
                </li>
                <li>
                  <b>
                    <L ko="대표이사" en="CEO" />
                  </b>
                  {t(site.ceoName)}
                </li>
                <li>
                  <b>
                    <L ko="사업자번호" en="Reg. No." />
                  </b>
                  {site.businessRegNo}
                </li>
              </ul>
            </div>
            <div>
              <h5>
                <svg className="i">
                  <use href="#phone" />
                </svg>
                Contact
              </h5>
              <ul>
                <li>
                  <b>Tel</b>
                  {site.tel}
                </li>
                {site.fax && (
                  <li>
                    <b>Fax</b>
                    {site.fax}
                  </li>
                )}
                <li>
                  <b>
                    <L ko="주소" en="Address" />
                  </b>
                  {t(site.address)}
                </li>
              </ul>
            </div>
            <div>
              <h5>
                <svg className="i">
                  <use href="#mail" />
                </svg>
                Etc
              </h5>
              <ul>
                <li>
                  <b>E-mail</b>
                  {site.contactEmail}
                </li>
                <li>
                  <NavLink href="/#contact">
                    <L ko="개인정보처리방침" en="Privacy Policy" />
                  </NavLink>
                </li>
              </ul>
            </div>
          </div>
          <div className="cp">
            <span>© FUTURE AI. All rights reserved.</span>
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
