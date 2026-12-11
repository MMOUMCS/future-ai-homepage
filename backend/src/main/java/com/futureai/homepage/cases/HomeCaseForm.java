package com.futureai.homepage.cases;

import com.futureai.homepage.common.i18n.LocalizedText;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotNull;

/** 메인 구축사례 카드 추가·수정 요청. kind는 추가할 때만 쓰고 수정 때는 무시한다. */
public record HomeCaseForm(
        HomeCase.Kind kind,
        LocalizedText client, LocalizedText title, LocalizedText summary, LocalizedText period,
        LocalizedText field, Long imageId, String icon, String scene,
        @Min(value = 0, message = "0~100 사이로 입력해 주세요.") @Max(value = 100, message = "0~100 사이로 입력해 주세요.")
        Integer progress,
        @NotNull(message = "노출 여부를 선택해 주세요.") Boolean visible) {
}
