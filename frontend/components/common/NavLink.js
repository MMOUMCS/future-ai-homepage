"use client";

// 사이트 안 링크. 미리 불러오기는 next/link 에 맡기고, 이동과 스크롤은 RouteProvider 규칙(원본 시안과 같은 간격)을 따른다.
import Link from "next/link";
import { useRoute } from "./Route";

export default function NavLink({ href, onClick, ...props }) {
  const { navigate } = useRoute();
  return (
    <Link
      href={href}
      scroll={false}
      prefetch
      onClick={(e) => {
        onClick?.(e);
        if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
        e.preventDefault();
        navigate(href);
      }}
      {...props}
    />
  );
}
