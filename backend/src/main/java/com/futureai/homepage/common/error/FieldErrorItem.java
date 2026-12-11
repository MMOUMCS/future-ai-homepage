package com.futureai.homepage.common.error;

/** 입력값 오류 한 건. field는 요청 JSON 기준 경로 (예: title.ko). */
public record FieldErrorItem(String field, String message) {
}
