package com.futureai.homepage.popup;

import com.futureai.homepage.common.i18n.LocalizedText;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;
import java.time.Instant;

/** 팝업 추가·수정 요청 (OpenAPI PopupForm). */
public record PopupForm(
        @NotBlank(message = "관리용 이름을 입력해 주세요.") @Size(max = 100, message = "관리용 이름은 100자 이하로 입력해 주세요.") String title,
        @NotNull(message = "이미지를 선택해 주세요.") Long imageId,
        Long imageEnId,
        LocalizedText alt,
        @Size(max = 500, message = "링크는 500자 이하로 입력해 주세요.")
        @Pattern(regexp = "^(https?://|/(?!/)).*", message = "링크는 http://, https:// 또는 /로 시작해야 합니다.") String linkUrl,
        Boolean openInNewTab,
        @NotNull(message = "시작 일시를 입력해 주세요.") Instant startsAt,
        Instant endsAt,
        @NotNull(message = "사용 여부를 선택해 주세요.") Boolean active) {
}
