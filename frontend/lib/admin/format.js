// 관리자 화면 날짜 표시·입력 변환. 서버는 UTC ISO, 화면은 브라우저 시간대(한국)로 보여 준다.

const pad = (n) => String(n).padStart(2, "0");

/** ISO → "2026.12.01 14:30" */
export function formatDateTime(iso) {
  if (!iso) return "";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "";
  return `${d.getFullYear()}.${pad(d.getMonth() + 1)}.${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

/** ISO → "2026.12.01" */
export function formatDate(iso) {
  return formatDateTime(iso).slice(0, 10);
}

/** ISO → <input type="datetime-local"> 값 */
export function toLocalInput(iso) {
  if (!iso) return "";
  const d = new Date(iso);
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

/** <input type="datetime-local"> 값 → ISO (빈 값은 null) */
export function fromLocalInput(value) {
  if (!value) return null;
  const d = new Date(value);
  return Number.isNaN(d.getTime()) ? null : d.toISOString();
}

/** 서버의 한/영 값 → 입력 상태 ({ko, en} 문자열) */
export const ltIn = (v) => ({ ko: v?.ko ?? "", en: v?.en ?? "" });

/** 입력 상태 → 서버로 보낼 한/영 값 (빈 영문은 null) */
export const ltOut = (v) => ({ ko: v?.ko ?? "", en: v?.en?.trim() ? v.en : null });
