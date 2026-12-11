// 공통 아이콘 스프라이트. <svg className="i"><use href="#id" /></svg> 로 참조한다. (시안 partials/common/icon-sprite.html)
export default function IconSprite() {
  return (
    <svg width="0" height="0" style={{ position: "absolute" }} aria-hidden="true"><defs>
    <symbol id="clock" viewBox="0 0 24 24"><circle cx="12" cy="12" r="9" /><path d="M12 7v5l3 2" /></symbol>
    <symbol id="repeat" viewBox="0 0 24 24"><path d="M4 11a8 8 0 0 1 14-5l2 2M20 4v4h-4M20 13a8 8 0 0 1-14 5l-2-2M4 20v-4h4" /></symbol>
    <symbol id="bldg" viewBox="0 0 24 24"><path d="M3 21h18M5 21V9l7-5 7 5v12M9 21v-6h6v6M9 11h.01M15 11h.01" /></symbol>
    <symbol id="chat" viewBox="0 0 24 24"><path d="M4 5h16v11H9l-5 4zM8 9h8M8 12h5" /></symbol>
    <symbol id="tag" viewBox="0 0 24 24"><rect x="4" y="3" width="16" height="18" rx="2" /><path d="M8 8h8M8 12h8M8 16h4" /></symbol>
    <symbol id="db" viewBox="0 0 24 24"><ellipse cx="12" cy="6" rx="8" ry="3" /><path d="M4 6v12c0 1.7 3.6 3 8 3s8-1.3 8-3V6M4 12c0 1.7 3.6 3 8 3s8-1.3 8-3" /></symbol>
    <symbol id="chart" viewBox="0 0 24 24"><path d="M4 20V4M4 20h16M8 16v-4M12 16V8M16 16v-6M20 16V6" /></symbol>
    <symbol id="net" viewBox="0 0 24 24"><rect x="9" y="3" width="6" height="5" /><rect x="3" y="16" width="6" height="5" /><rect x="15" y="16" width="6" height="5" /><path d="M12 8v4M6 16v-4h12v4" /></symbol>
    <symbol id="comp" viewBox="0 0 24 24"><circle cx="12" cy="12" r="9" /><path d="m15.5 8.5-2 5-5 2 2-5z" /></symbol>
    <symbol id="shield" viewBox="0 0 24 24"><path d="M12 3l8 3v6c0 4.5-3.4 8-8 9-4.6-1-8-4.5-8-9V6z" /><path d="m8.5 12 2.5 2.5 4.5-5" /></symbol>
    <symbol id="lock" viewBox="0 0 24 24"><rect x="5" y="11" width="14" height="10" rx="1" /><path d="M8 11V7a4 4 0 0 1 8 0v4M12 15v2" /></symbol>
    <symbol id="swap" viewBox="0 0 24 24"><path d="M4 8h14l-3-3M20 16H6l3 3" /></symbol>
    <symbol id="gear" viewBox="0 0 24 24"><circle cx="12" cy="12" r="3" /><path d="M12 2v3M12 19v3M4.2 4.2l2.1 2.1M17.7 17.7l2.1 2.1M2 12h3M19 12h3M4.2 19.8l2.1-2.1M17.7 6.3l2.1-2.1" /></symbol>
    <symbol id="arr" viewBox="0 0 24 24"><path d="M5 12h14M13 6l6 6-6 6" /></symbol>
    <symbol id="chk" viewBox="0 0 24 24"><circle cx="12" cy="12" r="9" /><path d="m8 12 3 3 5-6" /></symbol>
    <symbol id="phone" viewBox="0 0 24 24"><path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2z" /></symbol>
    <symbol id="mail" viewBox="0 0 24 24"><rect x="3" y="5" width="18" height="14" rx="2" /><path d="m3 7 9 6 9-6" /></symbol>
    <symbol id="pin" viewBox="0 0 24 24"><path d="M12 21s7-6 7-11a7 7 0 0 0-14 0c0 5 7 11 7 11z" /><circle cx="12" cy="10" r="2.5" /></symbol>
    <symbol id="scale" viewBox="0 0 24 24"><path d="M12 3v18M6 21h12M4 7h16M7 7l-3 7a3 3 0 0 0 6 0zM17 7l-3 7a3 3 0 0 0 6 0z" /></symbol>
    <symbol id="coin" viewBox="0 0 24 24"><circle cx="12" cy="12" r="9" /><path d="M14.5 9a2.5 2 0 0 0-5 0c0 3 5 1.5 5 4.5a2.5 2 0 0 1-5 0M12 6v2M12 16v2" /></symbol>
    <symbol id="doc" viewBox="0 0 24 24"><path d="M6 3h8l4 4v14H6zM14 3v4h4M9 12h6M9 16h6" /></symbol>
    <symbol id="flag" viewBox="0 0 24 24"><path d="M5 21V4M5 4h12l-2 4 2 4H5" /></symbol>
    <symbol id="search" viewBox="0 0 24 24"><circle cx="11" cy="11" r="7" /><path d="m20 20-4-4" /></symbol>
    <symbol id="spark" viewBox="0 0 24 24"><path d="M12 3l2 6 6 2-6 2-2 6-2-6-6-2 6-2z" /></symbol>
    <symbol id="user" viewBox="0 0 24 24"><circle cx="12" cy="8" r="4" /><path d="M4 21a8 8 0 0 1 16 0" /></symbol>
    <symbol id="box" viewBox="0 0 24 24"><path d="M12 3l8 4.5v9L12 21l-8-4.5v-9zM4 7.5l8 4.5 8-4.5M12 12v9" /></symbol>
    <symbol id="plan" viewBox="0 0 24 24"><path d="M5 4h14v16H5zM9 9h6M9 13h6M9 17h3" /></symbol>
    <symbol id="build" viewBox="0 0 24 24"><path d="m14 7 3-3 3 3-3 3zM3 21l10-10M10 8l6 6" /></symbol>
    <symbol id="ic-server" viewBox="0 0 24 24"><rect x="3" y="4" width="18" height="6" rx="1" /><rect x="3" y="14" width="18" height="6" rx="1" /><path d="M7 7h.01M7 17h.01M12 7h5M12 17h5" /></symbol>
    <symbol id="ic-pillars" viewBox="0 0 24 24"><path d="M3 20h18M5 20V10M9.5 20V10M14.5 20V10M19 20V10M2.5 10 12 4l9.5 6z" /></symbol>
    <symbol id="ic-lawbook" viewBox="0 0 24 24"><path d="M5 4h11a3 3 0 0 1 3 3v13H8a3 3 0 0 1-3-3zM5 17a3 3 0 0 1 3-3h11M10 8h5" /></symbol>
    <symbol id="ic-dome" viewBox="0 0 24 24"><path d="M3 21h18M5 21v-7h14v7M12 4v3M7 14a5 5 0 0 1 10 0M9 17v4M15 17v4M12 17v4" /></symbol>
    <symbol id="ic-hall" viewBox="0 0 24 24"><path d="M3 21h18M5 21V11h14v10M12 3l9 6H3zM9 21v-5h6v5" /></symbol>
    <symbol id="ic-city" viewBox="0 0 24 24"><path d="M3 21h18M5 21V10h5v11M10 21V4h5v17M15 21v-8h4v8M12 8h1M12 12h1" /></symbol>
    <symbol id="ic-badge" viewBox="0 0 24 24"><path d="M12 3l8 3v6c0 4.5-3.4 8-8 9-4.6-1-8-4.5-8-9V6z" /><path d="m12 8 1.2 2.5 2.8.4-2 2 .5 2.8L12 14.3 9.5 15.7l.5-2.8-2-2 2.8-.4z" /></symbol>
    <symbol id="ic-defense" viewBox="0 0 24 24"><path d="M12 3l8 3v6c0 4.5-3.4 8-8 9-4.6-1-8-4.5-8-9V6z" /><path d="m8.5 11 3.5-3 3.5 3M8.5 15l3.5-3 3.5 3" /></symbol>
    <symbol id="ic-wallet" viewBox="0 0 24 24"><path d="M4 7h14a2 2 0 0 1 2 2v10H6a2 2 0 0 1-2-2zM4 7a2 2 0 0 1 2-2h10M16 13h.01" /></symbol>
    <symbol id="ic-book" viewBox="0 0 24 24"><path d="M12 6c-2-1.5-5-2-8-2v14c3 0 6 .5 8 2 2-1.5 5-2 8-2V4c-3 0-6 .5-8 2zM12 6v14" /></symbol>
    <symbol id="ic-siren" viewBox="0 0 24 24"><path d="M6 19v-6a6 6 0 0 1 12 0v6M4 19h16M12 3v2M4.5 6.5 6 8M19.5 6.5 18 8" /></symbol>
    <symbol id="ic-chip" viewBox="0 0 24 24"><rect x="6" y="6" width="12" height="12" rx="1" /><rect x="9.5" y="9.5" width="5" height="5" /><path d="M9 3v3M15 3v3M9 18v3M15 18v3M3 9h3M3 15h3M18 9h3M18 15h3" /></symbol>
    <symbol id="ic-antenna" viewBox="0 0 24 24"><circle cx="12" cy="12" r="1" /><path d="M12 13v8M9 21h6M8.5 8.5a5 5 0 0 0 0 7M15.5 8.5a5 5 0 0 1 0 7M5.5 5.5a9 9 0 0 0 0 13M18.5 5.5a9 9 0 0 1 0 13" /></symbol>
    <symbol id="ic-med" viewBox="0 0 24 24"><rect x="3" y="3" width="18" height="18" rx="3" /><path d="M12 7v10M7 12h10" /></symbol>
    <symbol id="ic-cap" viewBox="0 0 24 24"><path d="M2 9l10-5 10 5-10 5zM6 11.5V16c0 1.5 2.7 3 6 3s6-1.5 6-3v-4.5M22 9v6" /></symbol>
    <symbol id="ic-leaf" viewBox="0 0 24 24"><path d="M20 4C10 4 5 9 5 16c0 1.3.3 2.5 1 3.5C13 19 20 15 20 4zM5 21c2-6 5-9 9-11" /></symbol>
    <symbol id="ic-people" viewBox="0 0 24 24"><circle cx="9" cy="8" r="3.5" /><path d="M2.5 20a6.5 6.5 0 0 1 13 0M16 4.5a3.5 3.5 0 0 1 0 7M18 14a6.5 6.5 0 0 1 3.5 6" /></symbol>
    <symbol id="ic-flame" viewBox="0 0 24 24"><path d="M12 3c1 4 5 6 5 11a5 5 0 0 1-10 0c0-2 1-3.5 2-4.5 0 1.5 1 2.5 2 2.5 0-3-1-6 1-9z" /></symbol>
    <symbol id="ic-train" viewBox="0 0 24 24"><rect x="5" y="3" width="14" height="14" rx="3" /><path d="M5 11h14M9 21l2-4M15 21l-2-4M9 14h.01M15 14h.01" /></symbol>
    <symbol id="ic-house" viewBox="0 0 24 24"><path d="M3 11 12 4l9 7M5 10v11h14V10M10 21v-6h4v6" /></symbol>
    <symbol id="ic-tower" viewBox="0 0 24 24"><path d="M6 21V4h8v17M14 9h4v12M3 21h18M9 8h2M9 12h2M9 16h2M16 13h.01M16 17h.01" /></symbol>
    <symbol id="ic-sprout" viewBox="0 0 24 24"><path d="M12 21v-9M12 12c0-4-3-6-7-6 0 4 2 6 7 6zM12 14c0-3 2.5-5 6-5 0 3-2 5-6 5z" /></symbol>
    <symbol id="ic-clip" viewBox="0 0 24 24"><rect x="5" y="4" width="14" height="17" rx="2" /><path d="M9 4V3h6v1M9 13l2 2 4-4" /></symbol>
    <symbol id="up" viewBox="0 0 24 24"><path d="M4 18 10 12l4 4 6-8M15 8h5v5" /></symbol>
    </defs></svg>
    
  );
}
