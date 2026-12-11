// 서브 화면 아이콘 (48×48 선 아이콘). 원본 sub-pages.js 의 IC·IC2.
import ColorIcon from "@/components/common/ColorIcon";

// 사업영역 카드의 icon 값은 BUSINESS_ICONS 의 이름 중 하나다 (docs/api/openapi.yaml BusinessAreaContent).

export const BUSINESS_ICONS = {
  layers: (
    <>
      <path d="M24 6 42 15 24 24 6 15z" /><path d="M6 23l18 9 18-9" /><path d="M6 31l18 9 18-9" />
    </>
  ),
  db: (
    <>
      <ellipse cx="24" cy="11" rx="14" ry="5" /><path d="M10 11v13c0 2.8 6.3 5 14 5s14-2.2 14-5V11" /><path d="M10 24v13c0 2.8 6.3 5 14 5s14-2.2 14-5V24" />
    </>
  ),
  chat: (
    <>
      <path d="M8 10h32a2 2 0 0 1 2 2v18a2 2 0 0 1-2 2H22l-8 8v-8H8a2 2 0 0 1-2-2V12a2 2 0 0 1 2-2z" /><path d="M24 15l1.6 4.4L30 21l-4.4 1.6L24 27l-1.6-4.4L18 21l4.4-1.6z" />
    </>
  ),
  route: (
    <>
      <circle cx="10" cy="38" r="4" /><circle cx="24" cy="22" r="4" /><circle cx="38" cy="10" r="4" /><path d="M13 35l8-10M27 19l8-6" />
    </>
  ),
  chart: (
    <>
      <path d="M6 40h36" /><path d="M10 34l9-10 7 6 12-16" /><circle cx="38" cy="14" r="2.5" />
    </>
  ),
  shield: (
    <>
      <path d="M24 5l15 6v11c0 9-6.5 16-15 20-8.5-4-15-11-15-20V11z" /><path d="M17 24l5 5 9-10" />
    </>
  ),
  gear: (
    <>
      <circle cx="24" cy="24" r="6" /><path d="M24 6v6M24 36v6M6 24h6M36 24h6M11.3 11.3l4.2 4.2M32.5 32.5l4.2 4.2M11.3 36.7l4.2-4.2M32.5 15.5l4.2-4.2" />
    </>
  ),
  scan: (
    <>
      <path d="M8 16V9h7M33 9h7v7M40 32v7h-7M15 39H8v-7" /><path d="M14 24h20" />
    </>
  ),
};

export const EXTRA_ICONS = {
  plug: (
    <>
      <path d="M17 6v10M31 6v10M12 16h24v6a12 12 0 0 1-24 0z" /><path d="M24 34v8" />
    </>
  ),
  repeat: (
    <>
      <path d="M8 22v-4a6 6 0 0 1 6-6h22l-5-5M40 26v4a6 6 0 0 1-6 6H12l5 5" />
    </>
  ),
  check: (
    <>
      <circle cx="24" cy="24" r="17" /><path d="M16 24l6 6 11-12" />
    </>
  ),
  link: (
    <>
      <path d="M20 28a8 8 0 0 0 11 0l7-7a8 8 0 0 0-11-11l-3 3M28 20a8 8 0 0 0-11 0l-7 7a8 8 0 0 0 11 11l3-3" />
    </>
  ),
  search: (
    <>
      <circle cx="21" cy="21" r="12" /><path d="M30 30l12 12" />
    </>
  ),
  lock: (
    <>
      <rect x="9" y="21" width="30" height="21" rx="3" /><path d="M15 21v-6a9 9 0 0 1 18 0v6M24 29v6" />
    </>
  ),
  eye: (
    <>
      <path d="M3 24s8-14 21-14 21 14 21 14-8 14-21 14S3 24 3 24z" /><circle cx="24" cy="24" r="6" />
    </>
  ),
  mask: (
    <>
      <path d="M3 24s8-14 21-14c4 0 7 1 10 3M45 24s-8 14-21 14c-4 0-7-1-10-3" /><path d="M8 8l32 32" />
    </>
  ),
  branch: (
    <>
      <circle cx="12" cy="10" r="4" /><circle cx="12" cy="38" r="4" /><circle cx="36" cy="18" r="4" /><path d="M12 14v20M36 22c0 8-12 6-24 12" />
    </>
  ),
  clock: (
    <>
      <circle cx="24" cy="24" r="17" /><path d="M24 14v10l7 5" />
    </>
  ),
  pulse: (
    <>
      <path d="M4 25h10l5-14 9 28 5-14h11" />
    </>
  ),
  undo: (
    <>
      <path d="M16 14l-8 8 8 8" /><path d="M8 22h22a10 10 0 0 1 0 20H20" />
    </>
  ),
  doc: (
    <>
      <path d="M12 5h18l8 8v30H12z" /><path d="M30 5v8h8M18 24h14M18 31h14" />
    </>
  ),
  cpu: (
    <>
      <rect x="12" y="12" width="24" height="24" rx="3" /><rect x="19" y="19" width="10" height="10" /><path d="M18 5v7M30 5v7M18 36v7M30 36v7M5 18h7M5 30h7M36 18h7M36 30h7" />
    </>
  ),
  tag: (
    <>
      <path d="M6 24V8a2 2 0 0 1 2-2h16l18 18-18 18z" /><circle cx="15" cy="15" r="2.5" />
    </>
  ),
  gauge: (
    <>
      <path d="M6 34a18 18 0 1 1 36 0" /><path d="M24 34l8-12" />
    </>
  ),
  globe: (
    <>
      <circle cx="24" cy="24" r="17" /><path d="M7 24h34M24 7c-8 9-8 25 0 34M24 7c8 9 8 25 0 34" />
    </>
  ),
  share: (
    <>
      <circle cx="10" cy="24" r="4" /><circle cx="38" cy="12" r="4" /><circle cx="38" cy="36" r="4" /><path d="M14 24l20-10M14 24l20 10" />
    </>
  ),
  compare: (
    <>
      <path d="M8 12h14v24H8zM26 20h14v16H26z" />
    </>
  ),
};

// 시안 2: 서브 화면 아이콘을 색상 아이콘(ColorIcon)으로 그린다. 이름(관리자 값)은 그대로 두고 그림만 바꾼다.
const COLOR = {
  layers: "layers", db: "data", chat: "chat", route: "link", chart: "growth", shield: "shield", gear: "gear",
  scan: "search", plug: "link", repeat: "clock", check: "award", link: "link", search: "search", lock: "shield",
  eye: "search", mask: "shield", branch: "link", clock: "clock", pulse: "growth", undo: "clock", doc: "doc",
  cpu: "chip", tag: "award", gauge: "target", globe: "cloud", share: "link", compare: "layers",
};

/** 서브 화면 아이콘. 모르는 이름이면 아무것도 그리지 않는다. line 을 주면 예전 48×48 선 아이콘. */
export function Icon48({ name, line = false }) {
  if (!line && COLOR[name]) return <ColorIcon name={COLOR[name]} />;
  const shape = EXTRA_ICONS[name] ?? BUSINESS_ICONS[name];
  return shape ? <svg viewBox="0 0 48 48">{shape}</svg> : null;
}
