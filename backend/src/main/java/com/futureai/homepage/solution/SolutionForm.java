package com.futureai.homepage.solution;

import com.futureai.homepage.common.i18n.LocalizedText;
import jakarta.validation.constraints.NotNull;
import tools.jackson.databind.JsonNode;

/** 솔루션 추가·수정 요청 (OpenAPI SolutionForm). content 구조는 SolutionService.CONTENT. */
public record SolutionForm(String slug, String name, String groupCode, LocalizedText function,
                           LocalizedText background, LocalizedText output, LocalizedText performance,
                           JsonNode content, Long imageId,
                           @NotNull(message = "노출 여부를 선택해 주세요.") Boolean visible) {
}
