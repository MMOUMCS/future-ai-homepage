// 메인 협력 기관 흐름 띠 (시안 partials/home/02-partner-ticker.html)
// 시안처럼 한국어 이름만 보여 주고, 끊김 없이 흐르도록 목록을 두 번 이어 붙인다.
function PartnerMark({ partner }) {
  if (partner.logo) {
    // eslint-disable-next-line @next/next/no-img-element -- 관리자가 올린 로고 (크기 미정)
    return <img className="i" src={partner.logo.url} alt="" />;
  }
  return (
    <svg className="i">
      <use href={`#${partner.icon ?? "bldg"}`} />
    </svg>
  );
}

export default function PartnerTicker({ section, partners }) {
  const loop = [...partners, ...partners];
  return (
    <div className="tk" aria-label={section?.title?.ko}>
      <div>
        {loop.map((p, i) => (
          <span key={`${p.id}-${i}`}>
            <PartnerMark partner={p} />
            {p.name.ko}
          </span>
        ))}
      </div>
    </div>
  );
}
