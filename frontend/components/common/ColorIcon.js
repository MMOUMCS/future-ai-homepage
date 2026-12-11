// 색상 아이콘 (시안 2): 글 대신 눈에 들어오는 큰 아이콘. 그라데이션 면 + 흰 선으로 그린다.
// <ColorIcon name="growth" /> — 크기는 CSS(width/height)로 정한다. 이름이 없으면 spark 를 그린다.
// 같은 이름의 아이콘이 한 화면에 여러 번 나와도 그라데이션 정의가 같아 id 가 겹쳐도 문제없다.

const C = {
  blue: ["#3DA5FF", "#1856D6"],
  vio: ["#B79CFF", "#7B3FF2"],
  mint: ["#7FE7D3", "#14B394"],
  amber: ["#FFD27A", "#FF9A3D"],
  coral: ["#FFB0A3", "#F2555A"],
  sky: ["#A9DCFF", "#3D8BFF"],
};

// 아이콘마다: 주 색, 보조 색, 그림(주 면 → 보조 면 → 흰 선 순서)
const ICONS = {
  growth: ["vio", "blue", (a, b) => (
    <>
      <rect x="8" y="36" width="10" height="20" rx="3" fill={b} opacity=".55" />
      <rect x="23" y="28" width="10" height="28" rx="3" fill={b} opacity=".75" />
      <rect x="38" y="18" width="10" height="38" rx="3" fill={a} />
      <path d="M10 26 24 15l9 6 17-13" stroke="#fff" strokeWidth="3.2" fill="none" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M42 8h8v8" stroke="#fff" strokeWidth="3.2" fill="none" strokeLinecap="round" strokeLinejoin="round" />
    </>
  )],
  people: ["blue", "sky", (a, b) => (
    <>
      <circle cx="42" cy="22" r="8" fill={b} />
      <path d="M28 52a14 14 0 0 1 28 0z" fill={b} />
      <circle cx="25" cy="21" r="10" fill={a} />
      <path d="M7 54a18 18 0 0 1 36 0z" fill={a} />
      <circle cx="22" cy="18" r="3" fill="#fff" opacity=".55" />
    </>
  )],
  layers: ["vio", "sky", (a, b) => (
    <>
      <path d="M32 34 6 22l26-12 26 12z" fill={a} />
      <path d="M6 32l26 12 26-12" stroke={b} strokeWidth="5" fill="none" strokeLinejoin="round" />
      <path d="M6 42l26 12 26-12" stroke={b} strokeWidth="5" fill="none" strokeLinejoin="round" opacity=".6" />
      <path d="M20 22l12-5 12 5" stroke="#fff" strokeWidth="2.5" fill="none" strokeLinecap="round" opacity=".8" />
    </>
  )],
  cube: ["amber", "coral", (a, b) => (
    <>
      <path d="M32 6 56 18v28L32 58 8 46V18z" fill={a} />
      <path d="M32 30v28L8 46V18z" fill={b} opacity=".85" />
      <path d="M8 18l24 12 24-12" stroke="#fff" strokeWidth="2.8" fill="none" strokeLinejoin="round" />
    </>
  )],
  search: ["blue", "vio", (a, b) => (
    <>
      <rect x="8" y="6" width="34" height="44" rx="5" fill={b} opacity=".35" />
      <rect x="12" y="10" width="34" height="44" rx="5" fill={a} />
      <path d="M19 21h20M19 29h14" stroke="#fff" strokeWidth="3" strokeLinecap="round" />
      <circle cx="40" cy="40" r="10" fill="#fff" />
      <circle cx="40" cy="40" r="6.5" fill="none" stroke={b} strokeWidth="3.4" />
      <path d="m45 45 8 8" stroke={b} strokeWidth="4.5" strokeLinecap="round" />
    </>
  )],
  doc: ["sky", "blue", (a, b) => (
    <>
      <path d="M14 6h24l12 12v38a2 2 0 0 1-2 2H14a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2z" fill={a} />
      <path d="M38 6v10a2 2 0 0 0 2 2h10z" fill={b} />
      <path d="M20 28h22M20 36h22M20 44h12" stroke="#fff" strokeWidth="3" strokeLinecap="round" />
    </>
  )],
  link: ["mint", "blue", (a, b) => (
    <>
      <rect x="6" y="10" width="22" height="18" rx="4" fill={a} />
      <rect x="36" y="36" width="22" height="18" rx="4" fill={b} />
      <path d="M17 28v9a4 4 0 0 0 4 4h15M47 36v-9a4 4 0 0 0-4-4H28" stroke={b} strokeWidth="3.4" fill="none" strokeLinecap="round" />
      <circle cx="17" cy="19" r="3.5" fill="#fff" />
      <circle cx="47" cy="45" r="3.5" fill="#fff" />
    </>
  )],
  shield: ["blue", "mint", (a, b) => (
    <>
      <path d="M32 4 54 12v16c0 14-9.5 25-22 30C19.5 53 10 42 10 28V12z" fill={a} />
      <path d="M32 4v54C19.5 53 10 42 10 28V12z" fill={b} opacity=".45" />
      <path d="m22 31 7 7 14-15" stroke="#fff" strokeWidth="4" fill="none" strokeLinecap="round" strokeLinejoin="round" />
    </>
  )],
  data: ["vio", "blue", (a, b) => (
    <>
      <ellipse cx="32" cy="14" rx="22" ry="8" fill={a} />
      <path d="M10 14v14c0 4.4 9.8 8 22 8s22-3.6 22-8V14c0 4.4-9.8 8-22 8s-22-3.6-22-8z" fill={b} opacity=".8" />
      <path d="M10 30v14c0 4.4 9.8 8 22 8s22-3.6 22-8V30c0 4.4-9.8 8-22 8s-22-3.6-22-8z" fill={a} opacity=".75" />
      <ellipse cx="32" cy="14" rx="12" ry="3" fill="#fff" opacity=".4" />
    </>
  )],
  cloud: ["sky", "vio", (a, b) => (
    <>
      <path d="M18 46a12 12 0 0 1-1-24 16 16 0 0 1 30-2 11 11 0 0 1 1 22z" fill={a} />
      <path d="M26 42h16M34 34v16" stroke={b} strokeWidth="4" strokeLinecap="round" />
      <circle cx="28" cy="24" r="4" fill="#fff" opacity=".5" />
    </>
  )],
  chip: ["vio", "amber", (a, b) => (
    <>
      <path d="M22 6v8M32 6v8M42 6v8M22 50v8M32 50v8M42 50v8M6 22h8M6 32h8M6 42h8M50 22h8M50 32h8M50 42h8" stroke={b} strokeWidth="3.4" strokeLinecap="round" />
      <rect x="14" y="14" width="36" height="36" rx="7" fill={a} />
      <rect x="23" y="23" width="18" height="18" rx="4" fill="#fff" opacity=".9" />
      <path d="M28 32h8" stroke={a} strokeWidth="3" strokeLinecap="round" />
    </>
  )],
  chat: ["blue", "sky", (a, b) => (
    <>
      <path d="M8 12a6 6 0 0 1 6-6h26a6 6 0 0 1 6 6v16a6 6 0 0 1-6 6H22l-10 8v-8a6 6 0 0 1-4-6z" fill={a} />
      <path d="M26 30h20a6 6 0 0 1 6 6v10a6 6 0 0 1-4 6v6l-9-6H26a6 6 0 0 1-6-6V36" fill={b} opacity=".85" />
      <circle cx="18" cy="20" r="2.6" fill="#fff" />
      <circle cx="27" cy="20" r="2.6" fill="#fff" />
      <circle cx="36" cy="20" r="2.6" fill="#fff" />
    </>
  )],
  gear: ["amber", "coral", (a, b) => (
    <>
      <path d="M28 4h8l1.5 7 5 2.2 6-4 5.6 5.6-4 6 2.2 5 7 1.5v8l-7 1.5-2.2 5 4 6-5.6 5.6-6-4-5 2.2L36 60h-8l-1.5-7-5-2.2-6 4-5.6-5.6 4-6-2.2-5L4 36v-8l7-1.5 2.2-5-4-6 5.6-5.6 6 4 5-2.2z" fill={a} />
      <circle cx="32" cy="32" r="11" fill={b} />
      <circle cx="32" cy="32" r="5" fill="#fff" />
    </>
  )],
  target: ["coral", "amber", (a, b) => (
    <>
      <circle cx="30" cy="34" r="24" fill={a} opacity=".35" />
      <circle cx="30" cy="34" r="16" fill={a} opacity=".7" />
      <circle cx="30" cy="34" r="8" fill={b} />
      <path d="m30 34 22-22M44 10l8 2 2 8" stroke="#fff" strokeWidth="3.4" fill="none" strokeLinecap="round" strokeLinejoin="round" />
    </>
  )],
  clock: ["mint", "sky", (a, b) => (
    <>
      <circle cx="32" cy="32" r="26" fill={a} />
      <circle cx="32" cy="32" r="19" fill={b} opacity=".55" />
      <path d="M32 18v15l10 6" stroke="#fff" strokeWidth="4" fill="none" strokeLinecap="round" strokeLinejoin="round" />
    </>
  )],
  award: ["amber", "vio", (a, b) => (
    <>
      <path d="m20 36-6 22 10-5 6 8 4-20zM44 36l6 22-10-5-6 8-4-20z" fill={b} />
      <circle cx="32" cy="26" r="20" fill={a} />
      <path d="m32 15 3.4 7 7.6 1-5.5 5.3 1.3 7.7L32 32.4 25.2 36l1.3-7.7L21 23l7.6-1z" fill="#fff" />
    </>
  )],
  building: ["sky", "blue", (a, b) => (
    <>
      <rect x="8" y="22" width="20" height="36" rx="3" fill={a} />
      <rect x="26" y="6" width="30" height="52" rx="3" fill={b} />
      <path d="M33 16h6M45 16h4M33 26h6M45 26h4M33 36h6M45 36h4M14 32h8M14 42h8" stroke="#fff" strokeWidth="3" strokeLinecap="round" />
    </>
  )],
  rocket: ["vio", "coral", (a, b) => (
    <>
      <path d="M22 42 12 44l6-12zM34 46l-2 10 12-6z" fill={b} />
      <path d="M52 8c-14 0-24 8-30 22l12 12c14-6 22-16 22-30z" fill={a} />
      <circle cx="40" cy="24" r="5" fill="#fff" />
      <path d="M14 50c2-4 6-6 8-4s0 6-4 8l-6 2z" fill={b} />
    </>
  )],
  spark: ["vio", "blue", (a, b) => (
    <>
      <path d="m28 6 5 15 15 5-15 5-5 15-5-15-15-5 15-5z" fill={a} />
      <path d="m48 36 3 8 8 3-8 3-3 8-3-8-8-3 8-3z" fill={b} />
    </>
  )],
};

export const COLOR_ICON_NAMES = Object.keys(ICONS);

export default function ColorIcon({ name, className = "cic", title }) {
  const [ka, kb, draw] = ICONS[name] ?? ICONS.spark;
  const id = `cic-${name in ICONS ? name : "spark"}`;
  return (
    <svg className={className} viewBox="0 0 64 64" aria-hidden={title ? undefined : true} role={title ? "img" : undefined}>
      {title && <title>{title}</title>}
      <defs>
        <linearGradient id={`${id}-a`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor={C[ka][0]} />
          <stop offset="1" stopColor={C[ka][1]} />
        </linearGradient>
        <linearGradient id={`${id}-b`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor={C[kb][0]} />
          <stop offset="1" stopColor={C[kb][1]} />
        </linearGradient>
      </defs>
      {draw(`url(#${id}-a)`, `url(#${id}-b)`)}
    </svg>
  );
}
