package com.futureai.homepage.common.content;

import java.util.List;

/** 화면 디자인에 미리 그려 둔 아이콘·배경 그림 이름 (프론트엔드 아이콘 스프라이트, scene-placeholders.css). */
public final class DesignOptions {

    /** 기관 아이콘 (협력 기관, 메인 구축사례 카드) */
    public static final List<String> ORG_ICONS = List.of("bldg", "scale", "coin", "ic-server", "ic-pillars",
            "ic-lawbook", "ic-dome", "ic-hall", "ic-city", "ic-badge", "ic-defense", "ic-wallet", "ic-book",
            "ic-siren", "ic-chip", "ic-antenna", "ic-med", "ic-cap", "ic-leaf", "ic-people", "ic-flame", "ic-train",
            "ic-house", "ic-tower", "ic-sprout", "ic-clip");

    /** 사진이 없을 때 보이는 배경 그림 */
    public static final List<String> SCENES = List.of("gov", "court", "office", "ai", "server", "city");

    /** 사업영역 카드 아이콘 */
    public static final List<String> FEATURE_ICONS = List.of("chat", "layers", "gear", "shield", "db", "scan",
            "route", "chart");

    private DesignOptions() {
    }
}
