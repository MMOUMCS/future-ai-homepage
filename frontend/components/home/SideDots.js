"use client";

// 메인 오른쪽 섹션 점 내비게이션. 화면 가운데에 걸친 섹션의 점이 켜진다. (시안 floating-nav.html, main.js side dots)
import { useEffect, useState } from "react";
import NavLink from "@/components/common/NavLink";

const SECTIONS = [
  "visual",
  "leader",
  "areas",
  "product",
  "demo",
  "overview",
  "reference",
  "pr",
  "contact",
];

export default function SideDots() {
  const [active, setActive] = useState(0);

  useEffect(() => {
    const els = SECTIONS.map((id) => document.getElementById(id)).filter(
      Boolean,
    );
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          if (e.isIntersecting) setActive(SECTIONS.indexOf(e.target.id));
        });
      },
      { rootMargin: "-45% 0px -50% 0px" },
    );
    els.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, []);

  return (
    <div className="dots" id="dots">
      {SECTIONS.map((id, i) => (
        <NavLink
          key={id}
          href={`#${id}`}
          aria-label={id}
          className={i === active ? "on" : ""}
        />
      ))}
    </div>
  );
}
