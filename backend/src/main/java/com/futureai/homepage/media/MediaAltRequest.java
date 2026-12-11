package com.futureai.homepage.media;

import jakarta.validation.Valid;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

public record MediaAltRequest(@NotNull(message = "대체 텍스트를 입력해 주세요.") @Valid Alt alt) {

    /** 이미지 대체 텍스트는 한글도 비워 둘 수 있어 LocalizedText 대신 별도 타입을 쓴다. */
    public record Alt(@Size(max = 200) String ko, @Size(max = 200) String en) {
    }
}
