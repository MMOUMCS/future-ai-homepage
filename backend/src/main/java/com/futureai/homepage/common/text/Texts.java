package com.futureai.homepage.common.text;

/** 입력 문자열 정리 도우미. */
public final class Texts {

    private Texts() {
    }

    /** 앞뒤 공백을 지우고, 비었으면 null. */
    public static String blankToNull(String value) {
        if (value == null) {
            return null;
        }
        String trimmed = value.strip();
        return trimmed.isEmpty() ? null : trimmed;
    }

    /** 앞뒤 공백을 지우고, null이면 빈 문자열. */
    public static String trimToEmpty(String value) {
        return value == null ? "" : value.strip();
    }

    /** LIKE 검색어: 소문자, 100자까지, 와일드카드 문자는 이스케이프(ESCAPE '\\'). */
    public static String likeKeyword(String q) {
        String value = trimToEmpty(q).toLowerCase(java.util.Locale.ROOT);
        if (value.length() > 100) {
            value = value.substring(0, 100);
        }
        return value.replace("\\", "\\\\").replace("%", "\\%").replace("_", "\\_");
    }
}
