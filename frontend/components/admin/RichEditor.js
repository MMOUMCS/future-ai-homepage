"use client";

// 공지 본문 편집기. 브라우저 기본 편집 기능(contentEditable)만 써서 라이브러리를 늘리지 않는다.
// 여기서 만든 HTML 은 저장할 때 서버가 허용 목록으로 다시 정화한다 (docs/decisions/0003 5절).
// 허용되지 않은 서식(글자색, 글꼴 등)은 저장 후 사라진다.
import { useEffect, useRef, useState } from "react";
import { uploadImage } from "@/lib/admin/api";

const SAFE_LINK = /^(https?:\/\/|mailto:|\/(?!\/))/i;

/** 서식 버튼. 누를 때 편집 영역의 선택이 풀리지 않도록 mousedown 기본 동작을 막는다. */
function Tool({ run, cmd, value = null, label, title }) {
  return (
    <button type="button" title={title} onMouseDown={(e) => e.preventDefault()} onClick={() => run(cmd, value)}>
      {label}
    </button>
  );
}

/**
 * @param {{ initialHtml: string, onChange: (html: string) => void, placeholder?: string }} props
 * initialHtml 은 처음 그릴 때만 쓴다. 내용을 통째로 바꾸려면 key 를 바꿔 다시 그린다.
 */
export default function RichEditor({ initialHtml, onChange, placeholder = "" }) {
  const body = useRef(null);
  const file = useRef(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (body.current) body.current.innerHTML = initialHtml || "";
    // 처음 한 번만 넣는다 (입력 중 다시 그리면 커서가 튄다)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const emit = () => onChange(body.current?.innerHTML ?? "");

  const run = (command, value = null) => {
    body.current?.focus();
    document.execCommand(command, false, value);
    emit();
  };

  const addLink = () => {
    const url = window.prompt("링크 주소 (https://, mailto:, / 로 시작)", "https://");
    if (!url) return;
    if (!SAFE_LINK.test(url.trim())) {
      window.alert("https://, http://, mailto: 또는 / 로 시작하는 주소만 쓸 수 있습니다.");
      return;
    }
    run("createLink", url.trim());
  };

  const onImage = async (e) => {
    const picked = e.target.files?.[0];
    e.target.value = "";
    if (!picked) return;
    setBusy(true);
    try {
      const uploaded = await uploadImage(picked);
      run("insertImage", uploaded.url);
    } catch (err) {
      window.alert(err.message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="rte">
      <div className="rte-bar" role="toolbar" aria-label="본문 서식">
        <Tool run={run} cmd="formatBlock" value="<p>" label="본문" title="본문 문단" />
        <Tool run={run} cmd="formatBlock" value="<h2>" label="제목2" title="큰 제목" />
        <Tool run={run} cmd="formatBlock" value="<h3>" label="제목3" title="중간 제목" />
        <span className="sep" />
        <Tool run={run} cmd="bold" label={<b>B</b>} title="굵게" />
        <Tool run={run} cmd="italic" label={<i>I</i>} title="기울임" />
        <Tool run={run} cmd="underline" label={<u>U</u>} title="밑줄" />
        <Tool run={run} cmd="strikeThrough" label={<s>S</s>} title="취소선" />
        <span className="sep" />
        <Tool run={run} cmd="insertUnorderedList" label="• 목록" title="글머리 목록" />
        <Tool run={run} cmd="insertOrderedList" label="1. 목록" title="번호 목록" />
        <Tool run={run} cmd="formatBlock" value="<blockquote>" label="인용" title="인용" />
        <Tool run={run} cmd="insertHorizontalRule" label="구분선" title="구분선" />
        <span className="sep" />
        <button type="button" onMouseDown={(e) => e.preventDefault()} onClick={addLink}>
          링크
        </button>
        <Tool run={run} cmd="unlink" label="링크 해제" title="링크 해제" />
        <button type="button" disabled={busy} onMouseDown={(e) => e.preventDefault()} onClick={() => file.current?.click()}>
          {busy ? "올리는 중…" : "이미지"}
        </button>
        <Tool run={run} cmd="removeFormat" label="서식 지우기" title="서식 지우기" />
      </div>
      <input ref={file} type="file" accept="image/jpeg,image/png,image/webp,image/gif" hidden onChange={onImage} />
      <div
        ref={body}
        className="rte-body"
        contentEditable
        suppressContentEditableWarning
        data-placeholder={placeholder}
        onInput={emit}
        onBlur={emit}
      />
    </div>
  );
}
