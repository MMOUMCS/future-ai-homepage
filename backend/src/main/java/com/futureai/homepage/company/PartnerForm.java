package com.futureai.homepage.company;

import com.futureai.homepage.common.i18n.LocalizedText;
import jakarta.validation.constraints.NotNull;

/** 협력 기관 추가·수정 요청 (OpenAPI PartnerForm). icon은 로고가 없을 때 보이는 기관 아이콘. */
public record PartnerForm(LocalizedText name, Long logoImageId, String icon,
                          @NotNull(message = "노출 여부를 선택해 주세요.") Boolean visible) {
}
