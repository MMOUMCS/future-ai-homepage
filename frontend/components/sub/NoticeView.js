"use client";

// 공지사항 목록·상세 (원본 sub-pages.js 의 PAGES.notice, noticeDraw)
// 목록은 GET /api/public/notices?q=&page=&size=, 상세는 GET /api/public/notices/{id} 값이다.
import { useState } from "react";
import { useT } from "@/components/common/Lang";
import NavLink from "@/components/common/NavLink";
import { listNotices } from "@/lib/api/browser";
import { NOTICE_PAGE_SIZE } from "./subConfig";

/** 게시일(UTC)을 한국 날짜 YYYY-MM-DD 로 */
function noticeDate(iso) {
  return new Date(Date.parse(iso) + 9 * 3600 * 1000).toISOString().slice(0, 10);
}

function Pager({ page, totalPages, go }) {
  const pages = Array.from({ length: totalPages }, (_, i) => i);
  const first = page === 0;
  const last = page === totalPages - 1;
  return (
    <div className="pager" id="pg">
      <button disabled={first} aria-label="처음" onClick={() => go(0)}>
        «
      </button>
      <button disabled={first} aria-label="이전" onClick={() => go(page - 1)}>
        ‹
      </button>
      {pages.map((i) => (
        <button key={i} className={i === page ? "on" : ""} onClick={() => go(i)}>
          {i + 1}
        </button>
      ))}
      <button disabled={last} aria-label="다음" onClick={() => go(page + 1)}>
        ›
      </button>
      <button disabled={last} aria-label="마지막" onClick={() => go(totalPages - 1)}>
        »
      </button>
    </div>
  );
}

/**
 * @param {object} props
 * @param {object} props.initial 첫 화면 목록 (PageMeta + items, 검색어 없음, page 0)
 */
export function NoticeList({ initial }) {
  const t = useT();
  const [q, setQ] = useState("");
  const [input, setInput] = useState("");
  const [result, setResult] = useState(initial);

  const load = async (nextQ, page) => {
    try {
      let r = await listNotices({ q: nextQ, page, size: NOTICE_PAGE_SIZE });
      // 마지막 페이지를 넘으면 마지막 페이지로 (원본과 같다)
      if (r.page > 0 && r.page >= r.totalPages) r = await listNotices({ q: nextQ, page: r.totalPages - 1, size: NOTICE_PAGE_SIZE });
      setQ(nextQ);
      setResult(r);
    } catch (e) {
      // 네트워크 오류면 지금 목록을 그대로 둔다
      console.error(e);
    }
  };

  return (
    <section className="sec">
      <div className="wrap">
        <div className="bar">
          <span className="count" id="nc">
            {`전체 ${result.totalElements} 건 - ${result.page + 1} 페이지`}
          </span>
          <form
            className="search"
            id="sf"
            role="search"
            onSubmit={(e) => {
              e.preventDefault();
              load(input.trim(), 0);
            }}
          >
            <input
              id="nq"
              type="search"
              placeholder="제목 검색"
              aria-label="제목 검색"
              value={input}
              onChange={(e) => setInput(e.target.value)}
            />
            <button type="submit">검색</button>
          </form>
        </div>
        <div className="tbl-wrap">
          <table className="board">
            <thead>
              <tr>
                <th>번호</th>
                <th>제목</th>
                <th>글쓴이</th>
                <th>날짜</th>
              </tr>
            </thead>
            <tbody id="nb">
              {result.items.length ? (
                result.items.map((n) => (
                  <tr className={n.pinned ? "pin" : ""} key={n.id}>
                    <td className={n.pinned ? "n pn" : "n"}>{n.pinned ? "공지" : n.id}</td>
                    <td className="t">
                      <NavLink href={`/notice/${n.id}`}>{t(n.title)}</NavLink>
                    </td>
                    <td>{n.authorName}</td>
                    <td>{noticeDate(n.publishedAt)}</td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={4} className="empty">
                    검색 결과가 없습니다.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
        <Pager page={result.page} totalPages={result.totalPages} go={(page) => load(q, page)} />
      </div>
    </section>
  );
}

function NeighborLink({ label, notice }) {
  const t = useT();
  return (
    <NavLink href={`/notice/${notice.id}`}>
      <span>{label}</span>
      <span>{t(notice.title)}</span>
      <span>{noticeDate(notice.publishedAt)}</span>
    </NavLink>
  );
}

/** @param {{ notice: object }} props PublicNotice (prev: 이전·오래된 글, next: 다음·최신 글) */
export function NoticeDetail({ notice }) {
  const t = useT();
  return (
    <section className="sec">
      <div className="wrap">
        <div className="dv">
          <div className="dv-h">
            <h2>{t(notice.title)}</h2>
            <div className="m">
              <span>{notice.authorName}</span>
              <span>{noticeDate(notice.publishedAt)}</span>
            </div>
          </div>
          {/* 본문은 서버가 허용 목록으로 정화한 HTML 이다 (docs/api 참고) */}
          <div className="dv-b" dangerouslySetInnerHTML={{ __html: t(notice.bodyHtml) }} />
          <div className="dv-n">
            {notice.next && <NeighborLink label="다음글" notice={notice.next} />}
            {notice.prev && <NeighborLink label="이전글" notice={notice.prev} />}
          </div>
        </div>
        <div className="dv-f">
          <NavLink className="btn" href="/notice">
            목록
          </NavLink>
        </div>
      </div>
    </section>
  );
}
