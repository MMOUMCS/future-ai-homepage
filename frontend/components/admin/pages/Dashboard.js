"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { PageHead } from "@/components/admin/ui";
import { adminApi } from "@/lib/admin/api";
import { formatDateTime } from "@/lib/admin/format";
import { Badge, INQUIRY_CATEGORY, INQUIRY_STATUS } from "./labels";

export default function Dashboard() {
  const [data, setData] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    Promise.all([
      adminApi("/api/admin/inquiries/summary"),
      adminApi("/api/admin/inquiries?size=5"),
      adminApi("/api/admin/notices?size=1"),
      adminApi("/api/admin/popups"),
      adminApi("/api/admin/settings"),
    ])
      .then(([summary, recent, notices, popups, settings]) => setData({ summary, recent, notices, popups, settings }))
      .catch((e) => setError(e.message));
  }, []);

  return (
    <>
      <PageHead eyebrow="Overview" title="대시보드" />
      {error && <p className="form-msg err">{error}</p>}
      {!data ? (
        !error && <div className="loading">불러오는 중…</div>
      ) : (
        <>
          {!data.settings.inquiryNotifyEmail && (
            <Link className="alert" href="/admin/settings">
              <b>문의 알림 메일 주소가 비어 있습니다</b>
              <span>새 문의가 와도 메일을 보내지 않습니다. 설정에서 받을 주소를 입력해 주세요 ›</span>
            </Link>
          )}
          {data.summary.notifyFailedCount > 0 && (
            <Link className="alert" href="/admin/inquiries">
              <b>알림 메일 발송 실패 {data.summary.notifyFailedCount}건</b>
              <span>문의는 정상 접수되었습니다. 문의 관리에서 내용을 확인해 주세요 ›</span>
            </Link>
          )}
          <div className="kpis">
            <Link className="kpi accent" href="/admin/inquiries?status=NEW" style={{ color: "inherit", textDecoration: "none" }}>
              <b>{data.summary.newCount}</b>
              <span>신규 문의</span>
            </Link>
            <div className="kpi">
              <b>{data.recent.totalElements}</b>
              <span>전체 문의</span>
            </div>
            <div className="kpi">
              <b>{data.notices.totalElements}</b>
              <span>공지사항</span>
            </div>
            <div className="kpi">
              <b>{data.popups.filter((p) => p.active).length}</b>
              <span>사용 중인 팝업</span>
            </div>
          </div>
          <div className="panel">
            <h2>최근 문의</h2>
            {data.recent.items.length ? (
              <table className="table">
                <thead>
                  <tr>
                    <th>상태</th>
                    <th>분류</th>
                    <th>이름</th>
                    <th>기관</th>
                    <th>접수일시</th>
                  </tr>
                </thead>
                <tbody>
                  {data.recent.items.map((q) => (
                    <tr key={q.id}>
                      <td>
                        <Badge map={INQUIRY_STATUS} value={q.status} />
                      </td>
                      <td>{INQUIRY_CATEGORY[q.category]}</td>
                      <td className="title-cell">{q.name}</td>
                      <td>{q.organization}</td>
                      <td className="nowrap">{formatDateTime(q.createdAt)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            ) : (
              <p className="empty">접수된 문의가 없습니다.</p>
            )}
          </div>
          <div className="panel">
            <h2>바로가기</h2>
            <div className="btn-row">
              <Link className="btn btn-secondary btn-sm" href="/admin/notices/new">
                공지 작성
              </Link>
              <Link className="btn btn-secondary btn-sm" href="/admin/popups">
                팝업 관리
              </Link>
              <Link className="btn btn-secondary btn-sm" href="/admin/settings">
                사이트 설정
              </Link>
            </div>
          </div>
        </>
      )}
    </>
  );
}
