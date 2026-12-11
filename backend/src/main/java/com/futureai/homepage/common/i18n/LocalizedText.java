package com.futureai.homepage.common.i18n;

import jakarta.validation.constraints.NotBlank;

/** 한/영 문구. ko는 필수, en은 선택. 공개 API는 withFallback()으로 en을 채워서 응답한다. */
public record LocalizedText(@NotBlank String ko, String en) {

    public static LocalizedText of(String ko, String en) {
        return new LocalizedText(ko, en);
    }

    /** en이 비어 있으면 ko 값으로 채운다. */
    public LocalizedText withFallback() {
        return new LocalizedText(ko, en == null || en.isBlank() ? ko : en);
    }
}
