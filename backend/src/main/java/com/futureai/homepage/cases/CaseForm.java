package com.futureai.homepage.cases;

import com.futureai.homepage.common.i18n.LocalizedText;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import java.util.List;

/** 구축사례 추가·수정 요청 (OpenAPI CaseForm). 문구 길이는 서비스에서 검사한다. */
public record CaseForm(
        String categoryCode,
        @NotNull(message = "연도를 입력해 주세요.") @Min(value = 1900, message = "연도를 확인해 주세요.")
        @Max(value = 2100, message = "연도를 확인해 주세요.") Integer year,
        LocalizedText client, LocalizedText title, LocalizedText summary, LocalizedText description,
        LocalizedText period, LocalizedText field, Long imageId, Boolean major, Integer sortOrder,
        @Size(max = 12, message = "적용 솔루션은 12개까지 고를 수 있습니다.") List<Long> solutionIds,
        @NotNull(message = "노출 여부를 선택해 주세요.") Boolean visible) {
}
