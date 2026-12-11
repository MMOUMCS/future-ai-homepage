"use client";

import { useSearchParams } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import { Field, Modal, PageHead, Pager, useToast } from "@/components/admin/ui";
import { adminApi, query } from "@/lib/admin/api";
import { formatDate, formatDateTime } from "@/lib/admin/format";
import { Badge, INQUIRY_CATEGORY, INQUIRY_STATUS, NOTIFY_STATUS } from "./labels";

export default function Inquiries() {
  const params = useSearchParams();
  const toast = useToast();
  const [filter, setFilter] = useState({
    status: params.get("status") ?? "",
    category: "",
    q: "",
    from: "",
    to: "",
    page: 0,
  });
  const [input, setInput] = useState("");
  const [result, setResult] = useState(null);
  const [open, setOpen] = useState(null); // { inquiry, status, adminMemo }
  const [busy, setBusy] = useState(false);

  const load = useCallback(
    () =>
      adminApi(`/api/admin/inquiries${query({ ...filter, size: 20 })}`)
        .then(setResult)
        .catch((e) => toast(e.message, true)),
    [filter, toast],
  );

  useEffect(() => {
    load();
  }, [load]);

  const setF = (patch) => setFilter((f) => ({ ...f, ...patch, page: 0 }));

  async function save() {
    setBusy(true);
    try {
      await adminApi(`/api/admin/inquiries/${open.inquiry.id}`, {
        method: "PATCH",
        body: { status: open.status, adminMemo: open.adminMemo },
      });
      toast("저장했습니다.");
      setOpen(null);
      load();
    } catch (e) {
      toast(e.message, true);
    } finally {
      setBusy(false);
    }
  }

  async function destroy(inquiry) {
    if (!window.confirm(`${inquiry.name}님의 문의를 지금 파기할까요? 개인정보가 즉시 삭제되며 되돌릴 수 없습니다.`)) return;
    try {
      await adminApi(`/api/admin/inquiries/${inquiry.id}`, { method: "DELETE" });
      toast("파기했습니다.");
      setOpen(null);
      load();
    } catch (e) {
      toast(e.message, true);
    }
  }

  const q = open?.inquiry;

  return (
    <>
      <PageHead eyebrow="Customer" title="문의 관리" />
      <div className="panel">
        <form
          className="toolbar"
          role="search"
          onSubmit={(e) => {
            e.preventDefault();
            setF({ q: input.trim() });
          }}
        >
          <input className="input" placeholder="이름 · 기관 · 메일 검색" value={input} onChange={(e) => setInput(e.target.value)} />
          <select className="select" value={filter.status} onChange={(e) => setF({ status: e.target.value })} aria-label="상태">
            <option value="">전체 상태</option>
            {Object.entries(INQUIRY_STATUS).map(([k, [, label]]) => (
              <option key={k} value={k}>
                {label}
              </option>
            ))}
          </select>
          <select className="select" value={filter.category} onChange={(e) => setF({ category: e.target.value })} aria-label="분류">
            <option value="">전체 분류</option>
            {Object.entries(INQUIRY_CATEGORY).map(([k, label]) => (
              <option key={k} value={k}>
                {label}
              </option>
            ))}
          </select>
          <input className="input" type="date" aria-label="시작일" style={{ minWidth: 0 }} value={filter.from} onChange={(e) => setF({ from: e.target.value })} />
          <span>~</span>
          <input className="input" type="date" aria-label="종료일" style={{ minWidth: 0 }} value={filter.to} onChange={(e) => setF({ to: e.target.value })} />
          <button className="btn btn-secondary btn-sm" type="submit">
            검색
          </button>
          <span className="caption muted" style={{ marginLeft: "auto" }}>
            {result ? `${result.totalElements}건` : ""}
          </span>
        </form>
        <p className="caption muted">문의는 접수일로부터 3년이 지나면 자동으로 파기됩니다.</p>
        {!result ? (
          <div className="loading">불러오는 중…</div>
        ) : result.items.length ? (
          <table className="table">
            <thead>
              <tr>
                <th>상태</th>
                <th>분류</th>
                <th>이름</th>
                <th>기관</th>
                <th>메일</th>
                <th>접수일시</th>
                <th>알림</th>
                <th />
              </tr>
            </thead>
            <tbody>
              {result.items.map((i) => (
                <tr key={i.id}>
                  <td>
                    <Badge map={INQUIRY_STATUS} value={i.status} />
                  </td>
                  <td className="nowrap">{INQUIRY_CATEGORY[i.category]}</td>
                  <td className="title-cell">{i.name}</td>
                  <td>{i.organization}</td>
                  <td>{i.email}</td>
                  <td className="nowrap">{formatDateTime(i.createdAt)}</td>
                  <td>
                    <Badge map={NOTIFY_STATUS} value={i.notifyStatus} />
                  </td>
                  <td className="actions">
                    <button className="link-btn" type="button" onClick={() => setOpen({ inquiry: i, status: i.status, adminMemo: i.adminMemo ?? "" })}>
                      보기
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        ) : (
          <p className="empty">문의가 없습니다.</p>
        )}
        {result && <Pager page={result.page} totalPages={result.totalPages} onChange={(page) => setFilter((f) => ({ ...f, page }))} />}
      </div>

      <Modal title="문의 상세" open={!!open} onClose={() => setOpen(null)} onSubmit={save} busy={busy}>
        {q && (
          <div className="inq-view">
            <dl>
              <dt>분류</dt>
              <dd>{INQUIRY_CATEGORY[q.category]}</dd>
              <dt>관심 제품</dt>
              <dd>{q.productInterest ? q.productInterest.toUpperCase() : "상담 후 결정"}</dd>
              <dt>이름</dt>
              <dd>{q.name}</dd>
              <dt>기관 · 회사</dt>
              <dd>{q.organization || "-"}</dd>
              <dt>메일</dt>
              <dd>
                <a href={`mailto:${q.email}`}>{q.email}</a>
              </dd>
              <dt>연락처</dt>
              <dd>{q.phone || "-"}</dd>
              <dt>접수일시</dt>
              <dd>
                {formatDateTime(q.createdAt)} ({q.lang === "en" ? "영문" : "국문"} 화면)
              </dd>
              <dt>개인정보 동의</dt>
              <dd>
                {formatDateTime(q.privacyConsentAt)} · 처리방침 {q.privacyPolicyVersion}
              </dd>
              <dt>알림 메일</dt>
              <dd>
                <Badge map={NOTIFY_STATUS} value={q.notifyStatus} /> {q.notifiedAt && formatDateTime(q.notifiedAt)}
              </dd>
              <dt>자동 파기</dt>
              <dd>{formatDate(q.purgeAt)} 예정</dd>
            </dl>
            <div className="msg">{q.message}</div>
            <div className="ed">
              <Field label="처리 상태">
                <select className="select" value={open.status} onChange={(e) => setOpen((o) => ({ ...o, status: e.target.value }))}>
                  {Object.entries(INQUIRY_STATUS).map(([k, [, label]]) => (
                    <option key={k} value={k}>
                      {label}
                    </option>
                  ))}
                </select>
              </Field>
              <Field label="내부 메모" hint="사이트 방문자에게는 보이지 않습니다.">
                <textarea className="textarea" maxLength={2000} value={open.adminMemo} onChange={(e) => setOpen((o) => ({ ...o, adminMemo: e.target.value }))} />
              </Field>
              <div>
                <button className="btn btn-secondary btn-sm" type="button" style={{ color: "#c9302c" }} onClick={() => destroy(q)}>
                  지금 파기
                </button>
              </div>
            </div>
          </div>
        )}
      </Modal>
    </>
  );
}
