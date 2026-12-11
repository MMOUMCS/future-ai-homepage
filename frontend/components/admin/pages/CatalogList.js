"use client";

// 솔루션·사업영역 목록 (순서 바꾸기, 편집 화면으로 이동)
import Link from "next/link";
import { PageHead } from "@/components/admin/ui";
import { OrderButtons, useList } from "@/components/admin/useList";

const KINDS = {
  solutions: {
    title: "솔루션",
    api: "/api/admin/solutions",
    note: "솔루션 화면의 제품 목록과 순서입니다. 사업영역·구축사례에 연결된 솔루션은 연결을 먼저 빼야 삭제할 수 있습니다.",
    name: (s) => s.name,
    sub: (s) => s.function.ko,
  },
  "business-areas": {
    title: "사업영역",
    api: "/api/admin/business-areas",
    note: "사업영역 화면의 탭과 순서입니다. 마지막 영역의 '다음 영역'은 첫 영역으로 이어집니다.",
    name: (a) => a.name.ko,
    sub: (a) => a.lead.ko,
  },
};

export default function CatalogList({ kind }) {
  const k = KINDS[kind];
  const { rows, move, remove } = useList(k.api, { orderUrl: `${k.api}/order` });
  return (
    <>
      <PageHead eyebrow="Content" title={k.title}>
        <Link className="btn btn-primary btn-sm" href={`/admin/${kind}/new`}>
          + {k.title} 추가
        </Link>
      </PageHead>
      <div className="panel">
        <p className="caption muted" style={{ marginTop: 0 }}>
          {k.note}
        </p>
        {!rows ? (
          <div className="loading">불러오는 중…</div>
        ) : (
          <table className="table">
            <thead>
              <tr>
                <th>순서</th>
                <th>이름</th>
                <th>주소</th>
                <th>상태</th>
                <th />
              </tr>
            </thead>
            <tbody>
              {rows.map((r, i) => (
                <tr key={r.id}>
                  <td>
                    <OrderButtons index={i} count={rows.length} onMove={move} />
                  </td>
                  <td className="title-cell">
                    <Link href={`/admin/${kind}/${r.id}`}>{k.name(r)}</Link>
                    <div className="caption muted">{k.sub(r)}</div>
                  </td>
                  <td className="caption">/{kind === "solutions" ? "solution" : "business"}/{r.slug}</td>
                  <td>
                    <span className={`status ${r.visible ? "done" : "off"}`}>{r.visible ? "노출" : "숨김"}</span>
                  </td>
                  <td className="actions">
                    <Link className="link-btn" href={`/admin/${kind}/${r.id}`}>
                      편집
                    </Link>
                    <button className="link-btn danger" type="button" onClick={() => remove(r, k.name(r))}>
                      삭제
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </>
  );
}
