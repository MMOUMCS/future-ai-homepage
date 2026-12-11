package com.futureai.homepage.business;

import com.futureai.homepage.common.i18n.LocalizedText;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import java.util.List;
import tools.jackson.databind.JsonNode;

/** 사업영역 추가·수정 요청 (OpenAPI BusinessAreaForm). content 구조는 BusinessAreaService.CONTENT. */
public record BusinessAreaForm(String slug, LocalizedText name, LocalizedText eyebrow, LocalizedText title,
                               LocalizedText lead, LocalizedText overview, Long bannerImageId, Long heroImageId, JsonNode content,
                               @Size(max = 12, message = "관련 솔루션은 12개까지 고를 수 있습니다.") List<Long> solutionIds,
                               @NotNull(message = "노출 여부를 선택해 주세요.") Boolean visible) {
}
