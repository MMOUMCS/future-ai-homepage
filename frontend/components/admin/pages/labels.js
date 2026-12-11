// 관리자 화면 표시 문구 (서버 값 → 한글)
export const INQUIRY_STATUS = {
  NEW: ["new", "신규"],
  IN_PROGRESS: ["progress", "처리중"],
  DONE: ["done", "완료"],
};
export const INQUIRY_CATEGORY = { PRODUCT: "제품문의", SUPPORT: "유지보수·기술지원", PARTNERSHIP: "제안·협업" };
export const NOTIFY_STATUS = {
  PENDING: ["off", "발송 대기"],
  SENT: ["done", "발송됨"],
  FAILED: ["warn", "발송 실패"],
  SKIPPED: ["off", "보내지 않음"],
};

export function Badge({ map, value }) {
  const [cls, label] = map[value] ?? ["", value];
  return <span className={`status ${cls}`}>{label}</span>;
}
