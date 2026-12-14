"use client";

// 사이트 안 링크. 미리 불러오기는 next/link 에 맡기고, 이동과 스크롤은 RouteProvider 규칙(원본 시안과 같은 간격)을 따른다.
import Link from "next/link";
import { IS_DEMO } from "@/lib/demo";
import { useRoute } from "./Route";

export default function NavLink({ href, onClick, ...props }) {
  const { navigate } = useRoute();
  return (
    <Link
      href={href}
      scroll={false}
      // 정적 export(디자인 데모)에서는 전체 미리 불러오기(prefetch=true)가 .txt 파일 주소를 쓰지 않아 이동이 멈추므로 기본값을 쓴다
      prefetch={IS_DEMO ? undefined : true}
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
