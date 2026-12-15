"use client";

// 메인 문의 섹션 (시안 partials/home/10-contact.html, main.js 의 문의 폼)
// 위쪽 문구는 공통 섹션(common/contact-cta), 연락처는 사이트 설정 값이다.
// 폼 라벨·안내 문구는 고정 문구라 코드에 둔다. 보낼 값은 InquiryCreateRequest 모양으로 만든다.
import { useState } from "react";
import { createInquiry } from "@/lib/api/browser";
import { L, Tx, useLang, useT } from "@/components/common/Lang";

const CATEGORIES = [
  { value: "PRODUCT", ko: "제품문의", en: "Product inquiry" },
  { value: "SUPPORT", ko: "유지보수·기술지원", en: "Maintenance / support" },
  { value: "PARTNERSHIP", ko: "제안·협업", en: "Proposal / partnership" },
];
const PRODUCTS = ["FLUX", "ATLAS", "PRISM", "RELAY", "SCOUT", "SAGE"];

const MESSAGES = {
  sending: ["보내는 중입니다…", "Sending…"],
  sent: ["문의가 접수되었습니다. 담당자가 확인 후 연락드리겠습니다.", "Your inquiry has been received. We will contact you soon."],
  invalid: ["필수 항목과 개인정보 동의를 확인해 주세요.", "Please complete the required fields and consent."],
  tooMany: ["문의가 너무 많이 접수되었습니다. 잠시 후 다시 시도해 주세요.", "Too many requests. Please try again later."],
  demo: ["디자인 데모 사이트라 문의는 전송되지 않습니다.", "This is a design demo. Inquiries are not sent."],
  error: ["보내지 못했습니다. 잠시 후 다시 시도하거나 메일로 문의해 주세요.", "Could not send. Please try again later or contact us by e-mail."],
};

/** 폼 값을 문의 접수 요청(InquiryCreateRequest)으로 바꾼다. 빈 선택 칸은 null. */
function toInquiryRequest(form, lang) {
  const v = (name) => form.elements.namedItem(name).value.trim();
  const optional = (name) => v(name) || null;
  return {
    category: v("category"),
    productInterest: optional("productInterest"),
    name: v("name"),
    organization: optional("organization"),
    email: v("email"),
    phone: optional("phone"),
    message: v("message"),
    privacyConsent: form.elements.namedItem("privacyConsent").checked,
    lang,
    website: v("website"),
  };
}

export default function ContactSection({ site }) {
  const t = useT();
  const { lang } = useLang();
  const cta = site.sections?.["contact-cta"];
  const [message, setMessage] = useState(null);

  async function onSubmit(e) {
    e.preventDefault();
    const form = e.currentTarget;
    if (message === "sending") return;
    if (!form.checkValidity()) {
      setMessage("invalid");
      return;
    }
    setMessage("sending");
    const result = await createInquiry(toInquiryRequest(form, lang));
    if (result.ok) {
      form.reset();
      setMessage("sent");
    } else if (result.demo) {
      setMessage("demo");
    } else if (result.status === 400) {
      setMessage("invalid");
    } else if (result.status === 429) {
      setMessage("tooMany");
    } else {
      setMessage("error");
    }
  }

  return (
    <section className="sec soft" id="contact" data-s="">
      <div className="wrap ctg">
        <div className="ctl rv in">
          {cta && (
            <>
              <div className="lab">{t(cta.eyebrow)}</div>
              <h2>
                <Tx v={cta.title} />
              </h2>
              <p>
                <Tx v={cta.lead} />
              </p>
            </>
          )}
          <ul className="cl">
            <li>
              <svg className="i">
                <use href="#phone" />
              </svg>
              <div>
                <small>
                  <L ko="대표전화" en="Phone" />
                </small>
                {site.tel}
              </div>
            </li>
            <li>
              <svg className="i">
                <use href="#mail" />
              </svg>
              <div>
                <small>E-mail</small>
                {site.contactEmail}
              </div>
            </li>
            <li>
              <svg className="i">
                <use href="#pin" />
              </svg>
              <div>
                <small>
                  <L ko="주소" en="Address" />
                </small>
                <span>{t(site.address)}</span>
              </div>
            </li>
          </ul>
        </div>
        <form className="rv d1 in" id="fm" noValidate onSubmit={onSubmit}>
          <div>
            <label>
              <L ko="대분류" en="Category" />
            </label>
            <select name="category">
              {CATEGORIES.map((c) => (
                <option key={c.value} value={c.value}>
                  {t(c.ko, c.en)}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label>
              <L ko="소분류" en="Product" />
            </label>
            <select name="productInterest">
              <option value="">{t("상담 후 결정", "Decide after consultation")}</option>
              {PRODUCTS.map((p) => (
                <option key={p} value={p.toLowerCase()}>
                  {p}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label>
              <L ko="이름" en="Name" />
            </label>
            <input name="name" required maxLength={50} />
          </div>
          <div>
            <label>
              <L ko="기관·회사명" en="Organization" />
            </label>
            <input name="organization" maxLength={100} />
          </div>
          <div>
            <label>E-mail</label>
            <input name="email" type="email" required maxLength={254} />
          </div>
          <div>
            <label>
              <L ko="연락처" en="Phone" />
            </label>
            <input name="phone" type="tel" maxLength={30} pattern="[0-9+\-() ]*" />
          </div>
          <div className="f">
            <label>
              <L ko="문의 내용" en="Message" />
            </label>
            <textarea name="message" required maxLength={5000} />
          </div>
          {/* 봇 차단용 숨김 칸. 사람은 볼 수 없고 비워 둔다 (서버가 값이 있으면 저장하지 않음) */}
          <input
            name="website"
            tabIndex={-1}
            autoComplete="off"
            aria-hidden="true"
            style={{ position: "absolute", left: "-9999px", width: 1, height: 1, opacity: 0 }}
          />
          <label className="agree f">
            <input name="privacyConsent" type="checkbox" required />
            <span>
              <L
                ko="[필수] 개인정보 수집·이용에 동의합니다. (처리방침 링크 연결 예정)"
                en="[Required] I agree to the collection and use of personal information. (Privacy policy link to be added)"
              />
            </span>
          </label>
          <div className="f">
            <button className="btn btn-p" type="submit" disabled={message === "sending"}>
              <span>
                <L ko="문의 보내기" en="Submit" />
              </span>
              <svg className="i">
                <use href="#arr" />
              </svg>
            </button>{" "}
            <span className="msg" id="msg">
              {message && t(...MESSAGES[message])}
            </span>
          </div>
        </form>
      </div>
    </section>
  );
}
