"use client";

// 이미지 선택 칸: 파일을 고르면 바로 업로드(POST /api/admin/media)하고 받은 id 를 넘긴다.
import { useRef, useState } from "react";
import { uploadImage } from "@/lib/admin/api";

/**
 * @param {{ image: {id: number, url: string}|null, onChange: (image: object|null) => void, spec?: string, optional?: boolean }} props
 */
export default function ImageField({ image, onChange, spec, optional = false }) {
  const input = useRef(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function onFile(e) {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    setBusy(true);
    setError("");
    try {
      const uploaded = await uploadImage(file);
      onChange({ id: uploaded.id, url: uploaded.url, width: uploaded.width, height: uploaded.height });
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="img-field">
      <div className="img-preview">
        {image ? (
          // eslint-disable-next-line @next/next/no-img-element -- 업로드 이미지를 원본 그대로 보여 준다
          <img src={image.url} alt="" />
        ) : (
          <span>이미지 없음</span>
        )}
      </div>
      <div className="img-controls">
        <div className="btn-row">
          <button className="btn btn-secondary btn-sm" type="button" disabled={busy} onClick={() => input.current?.click()}>
            {busy ? "올리는 중…" : image ? "이미지 바꾸기" : "이미지 올리기"}
          </button>
          {optional && image && (
            <button className="btn btn-secondary btn-sm" type="button" onClick={() => onChange(null)}>
              빼기
            </button>
          )}
        </div>
        <input ref={input} type="file" accept="image/jpeg,image/png,image/webp,image/gif" hidden onChange={onFile} />
        {image?.width && (
          <p className="img-dims ok">
            {image.width} × {image.height}px
          </p>
        )}
        <div className="img-spec">
          JPEG·PNG·WebP·GIF, 10MB 이하. 긴 변이 2560px를 넘으면 줄여서 저장합니다.
          {spec && (
            <>
              <br />
              <b>{spec}</b>
            </>
          )}
        </div>
        {error && <p className="err-text">{error}</p>}
      </div>
    </div>
  );
}
