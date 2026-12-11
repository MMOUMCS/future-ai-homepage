package com.futureai.homepage.section;

import jakarta.validation.constraints.NotNull;
import tools.jackson.databind.JsonNode;

/** 섹션 저장 요청. content 구조는 SectionSchemas 에서 섹션별로 검사한다. */
public record SectionUpdateRequest(@NotNull(message = "내용이 없습니다.") JsonNode content,
                                   @NotNull(message = "노출 여부를 선택해 주세요.") Boolean visible) {
}
