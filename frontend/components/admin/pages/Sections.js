"use client";

// 화면 문구 (page_section). 화면마다 정해진 섹션만 있고, 섹션마다 입력 칸이 다르다 (서버가 구조를 내려 준다).
import Link from "next/link";
import { useEffect, useState } from "react";
import ContentEditor from "@/components/admin/ContentEditor";
import { PageHead, useToast } from "@/components/admin/ui";
import { ApiError, adminApi } from "@/lib/admin/api";
import { formatDateTime } from "@/lib/admin/format";
import { SECTION_PAGES } from "./sectionPages";


function SectionPanel({ pageKey, section, onSaved }) {
  const toast = useToast();
  const [content, setContent] = useState(section.content);
  const [visible, setVisible] = useState(section.visible || !section.updatedAt);
  const [errors, setErrors] = useState({});
  const [busy, setBusy] = useState(false);
  const [dirty, setDirty] = useState(false);

  async function save() {
    setBusy(true);
    setErrors({});
    try {
      const saved = await adminApi(`/api/admin/pages/${pageKey}/sections/${section.sectionKey}`, {
        method: "PUT",
        body: { content, visible },
      });
      setContent(saved.content);
      setDirty(false);
      onSaved(saved);
      toast("저장했습니다. 사이트에 바로 반영됩니다.");
    } catch (err) {
      if (err instanceof ApiError) setErrors(err.fieldErrors());
      toast(err.message, true);
    } finally {
      setBusy(false);
    }
  }

  return (
    <details className="panel section-panel">
      <summary>
        <b>{section.label}</b>
        <span className={`status ${section.visible ? "done" : "off"}`}>{section.visible ? "노출" : section.updatedAt ? "숨김" : "미등록"}</span>
        {dirty && <span className="status progress">저장 안 됨</span>}
        <span className="caption muted when">
          {section.updatedAt ? `수정 ${formatDateTime(section.updatedAt)}` : ""}
        </span>
      </summary>
      <div className="section-body">
        <ContentEditor
          schema={section.schema}
          value={content}
          errors={errors}
          onChange={(next) => {
            setContent(next);
            setDirty(true);
          }}
        />
        <div className="section-actions">
          <label className="ed-check">
            <input
              type="checkbox"
              checked={visible}
              onChange={(e) => {
                setVisible(e.target.checked);
                setDirty(true);
              }}
            />{" "}
            사이트에 보이기
          </label>
          <button className="btn btn-primary btn-sm" type="button" disabled={busy} onClick={save}>
            {busy ? "저장 중…" : "이 섹션 저장"}
          </button>
        </div>
      </div>
    </details>
  );
}

export default function Sections({ pageKey }) {
  const toast = useToast();
  const [sections, setSections] = useState(null);
  const title = SECTION_PAGES.find(([key]) => key === pageKey)?.[1] ?? pageKey;

  useEffect(() => {
    adminApi(`/api/admin/pages/${pageKey}/sections`)
      .then(setSections)
      .catch((e) => toast(e.message, true));
  }, [pageKey, toast]);

  return (
    <>
      <PageHead eyebrow="Pages" title={`화면 문구 · ${title}`} />
      <div className="page-tabs">
        {SECTION_PAGES.map(([key, label]) => (
          <Link key={key} href={`/admin/pages/${key}`} className={key === pageKey ? "on" : ""}>
            {label}
          </Link>
        ))}
      </div>
      <p className="caption muted">
        섹션을 펼쳐 고친 뒤 섹션마다 저장합니다. 문구 안에서 줄을 바꾸면 사이트에서도 줄이 바뀌고, <b>**글자**</b> 처럼 감싸면 강조색으로
        보입니다. 영문 칸을 비우면 영문 화면에 한국어가 나옵니다. 사진을 올리지 않은 칸은 사이트에 시안의 기본 그림이 보입니다.
      </p>
      {!sections ? (
        <div className="loading">불러오는 중…</div>
      ) : (
        <div className="section-list">
          {sections.map((s) => (
            <SectionPanel
              key={`${pageKey}/${s.sectionKey}`}
              pageKey={pageKey}
              section={s}
              onSaved={(saved) => setSections((list) => list.map((x) => (x.sectionKey === saved.sectionKey ? saved : x)))}
            />
          ))}
        </div>
      )}
    </>
  );
}
