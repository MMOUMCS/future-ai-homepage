package com.futureai.homepage.company;

import com.futureai.homepage.common.i18n.LocalizedText;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import java.util.List;

/** 연혁 추가·수정 요청 (OpenAPI HistoryForm). 문구 길이는 서비스에서 검사한다. */
public record HistoryForm(
        @NotNull(message = "연도를 입력해 주세요.") @Min(value = 1900, message = "연도를 확인해 주세요.")
        @Max(value = 2100, message = "연도를 확인해 주세요.") Integer year,
        LocalizedText title,
        @Size(max = 10, message = "항목은 10개까지 입력할 수 있습니다.") List<LocalizedText> items,
        Long imageId,
        Integer sortOrder,
        @NotNull(message = "노출 여부를 선택해 주세요.") Boolean visible) {
}
