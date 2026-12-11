"use client";

import ImageField from "@/components/admin/ImageField";
import { Field, LtInput, Modal, PageHead } from "@/components/admin/ui";
import { useEditor } from "@/components/admin/useEditor";
import { useList } from "@/components/admin/useList";
import { formatDateTime, ltIn, ltOut } from "@/lib/admin/format";

const PAGE_NAMES = {
  default: "기본값 (모든 화면 공통)",
  home: "메인",
  company: "회사소개",
  business: "사업영역",
  solution: "솔루션",
  case: "구축사례",
  notice: "공지사항",
  contact: "문의",
};

const toForm = (s) => ({ title: ltIn(s.title), description: ltIn(s.description), keywords: ltIn(s.keywords), ogImage: s.ogImage });
const toBody = (f) => ({ title: ltOut(f.title), description: ltOut(f.description), keywords: ltOut(f.keywords), ogImageId: f.ogImage?.id ?? null });

export default function Seo() {
  const { rows, reload } = useList("/api/admin/seo");
  const ed = useEditor({ url: "/api/admin/seo", toBody, onSaved: reload });
  const f = ed.editing?.form;

  return (
    <>
      <PageHead eyebrow="Settings" title="검색 노출 (SEO)" />
      <div className="panel">
        <p className="caption muted" style={{ marginTop: 0 }}>
          검색 결과와 메신저 공유 미리보기에 보이는 제목·설명·이미지입니다. 화면 칸을 비우면 &apos;기본값&apos;이 쓰입니다. 사업영역·솔루션·구축사례의 세부
          화면 제목은 &quot;항목 이름 | 이 화면 제목&quot; 으로 만들어집니다.
        </p>
        {!rows ? (
          <div className="loading">불러오는 중…</div>
        ) : (
          <table className="table">
            <thead>
              <tr>
                <th>화면</th>
                <th>제목</th>
                <th>설명</th>
                <th>공유 이미지</th>
                <th>수정</th>
                <th />
              </tr>
            </thead>
            <tbody>
              {rows.map((s) => (
                <tr key={s.pageKey}>
                  <td className="nowrap">{PAGE_NAMES[s.pageKey] ?? s.pageKey}</td>
                  <td className="title-cell">{s.title.ko || <span className="muted">기본값</span>}</td>
                  <td className="caption">{s.description.ko || <span className="muted">기본값</span>}</td>
                  <td className="caption">{s.ogImage ? "있음" : "-"}</td>
                  <td className="caption nowrap">{s.updatedAt ? formatDateTime(s.updatedAt) : "-"}</td>
                  <td className="actions">
                    <button className="link-btn" type="button" onClick={() => ed.open(s.pageKey, toForm(s))}>
                      편집
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      <Modal title={`SEO · ${PAGE_NAMES[ed.editing?.id] ?? ""}`} open={!!ed.editing} onClose={ed.close} onSubmit={ed.save} busy={ed.busy}>
        {f && (
          <div className="ed">
            <Field label="제목" hint="70자 이하. 검색 결과 제목과 브라우저 탭에 보입니다." error={ed.errorOf("title")}>
              <LtInput value={f.title} onChange={(title) => ed.set({ title })} maxLength={70} />
            </Field>
            <Field label="설명" hint="200자 이하. 검색 결과 제목 아래에 보입니다." error={ed.errorOf("description")}>
              <LtInput value={f.description} onChange={(description) => ed.set({ description })} maxLength={200} multiline rows={3} />
            </Field>
            <Field label="키워드" hint="쉼표로 구분. 300자 이하" error={ed.errorOf("keywords")}>
              <LtInput value={f.keywords} onChange={(keywords) => ed.set({ keywords })} maxLength={300} />
            </Field>
            <Field label="공유 이미지 (og:image)" error={ed.errorOf("ogImageId")}>
              <ImageField image={f.ogImage} onChange={(ogImage) => ed.set({ ogImage })} optional spec="1200×630px 권장" />
            </Field>
          </div>
        )}
      </Modal>
    </>
  );
}
