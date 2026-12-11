"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { PageHead, Pager, useToast } from "@/components/admin/ui";
import { adminApi, query } from "@/lib/admin/api";
import { formatDate } from "@/lib/admin/format";

export default function NoticeList() {
  const toast = useToast();
  const [input, setInput] = useState("");
  const [state, setState] = useState({ q: "", page: 0 });
  const [result, setResult] = useState(null);

  const load = useCallback(
    () =>
      adminApi(`/api/admin/notices${query({ q: state.q, page: state.page, size: 20 })}`)
        .then((r) => setResult({ ...r, loadedAt: Date.now() }))
        .catch((e) => toast(e.message, true)),
    [state, toast],
  );

  useEffect(() => {
    load();
  }, [load]);

  async function remove(notice) {
    if (!window.confirm(`"${notice.title.ko}" 공지를 삭제할까요? 되돌릴 수 없습니다.`)) return;
    try {
      await adminApi(`/api/admin/notices/${notice.id}`, { method: "DELETE" });
      toast("삭제했습니다.");
      load();
    } catch (e) {
      toast(e.message, true);
    }
  }

  return (
    <>
      <PageHead eyebrow="Content" title="공지사항">
        <Link className="btn btn-primary btn-sm" href="/admin/notices/new">
          + 새 공지
        </Link>
      </PageHead>
      <div className="panel">
        <form
          className="toolbar"
          role="search"
          onSubmit={(e) => {
            e.preventDefault();
            setState({ q: input.trim(), page: 0 });
          }}
        >
          <input className="input" placeholder="제목 검색" value={input} onChange={(e) => setInput(e.target.value)} />
          <button className="btn btn-secondary btn-sm" type="submit">
            검색
          </button>
          <span className="caption muted" style={{ marginLeft: "auto" }}>
            {result ? `${result.totalElements}건` : ""}
          </span>
        </form>
        {!result ? (
          <div className="loading">불러오는 중…</div>
        ) : result.items.length ? (
          <table className="table">
            <thead>
              <tr>
                <th>번호</th>
                <th>제목</th>
                <th>상태</th>
                <th>게시일</th>
                <th>조회</th>
                <th />
              </tr>
            </thead>
            <tbody>
              {result.items.map((n) => {
                const scheduled = n.published && Date.parse(n.publishedAt) > result.loadedAt;
                return (
                  <tr key={n.id}>
                    <td>{n.id}</td>
                    <td className="title-cell">
                      {n.pinned && <span className="status new">고정</span>}{" "}
                      <Link href={`/admin/notices/${n.id}`} style={{ color: "inherit" }}>
                        {n.title.ko}
                      </Link>
                    </td>
                    <td>
                      {!n.published ? (
                        <span className="status off">비공개</span>
                      ) : scheduled ? (
                        <span className="status progress">예약</span>
                      ) : (
                        <span className="status done">공개</span>
                      )}
                    </td>
                    <td className="nowrap">{formatDate(n.publishedAt)}</td>
                    <td>{n.viewCount}</td>
                    <td className="actions">
                      <Link className="link-btn" href={`/admin/notices/${n.id}`}>
                        편집
                      </Link>
                      <button className="link-btn danger" type="button" onClick={() => remove(n)}>
                        삭제
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        ) : (
          <p className="empty">{state.q ? "검색 결과가 없습니다." : "등록된 공지가 없습니다."}</p>
        )}
        {result && <Pager page={result.page} totalPages={result.totalPages} onChange={(page) => setState((s) => ({ ...s, page }))} />}
      </div>
    </>
  );
}
