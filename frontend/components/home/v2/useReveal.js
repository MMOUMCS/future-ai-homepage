"use client";

// 시안 2 메인 섹션 공통: 화면에 들어온 .rv 요소에 "in" 을 붙여 등장 효과를 켠다 (styles/site/common/reveal.css).
import { useEffect } from "react";

export function useReveal(ref) {
  useEffect(() => {
    const items = ref.current?.querySelectorAll(".rv:not(.in)") ?? [];
    if (!("IntersectionObserver" in window)) {
      items.forEach((el) => el.classList.add("in"));
      return undefined;
    }
    const io = new IntersectionObserver(
      (entries) =>
        entries.forEach((e) => {
          if (e.isIntersecting) {
            e.target.classList.add("in");
            io.unobserve(e.target);
          }
        }),
      { rootMargin: "0px 0px -12% 0px" },
    );
    items.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, [ref]);
}
