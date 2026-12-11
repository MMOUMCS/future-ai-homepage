package com.futureai.homepage.notice;

import com.futureai.homepage.common.i18n.LocalizedText;
import jakarta.validation.Valid;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import java.time.Instant;

/** 공지 등록·수정 요청 (OpenAPI NoticeForm). 길이 검사는 서비스에서 정화 후 한다. */
public record NoticeForm(
        @NotNull(message = "제목을 입력해 주세요.") @Valid LocalizedText title,
        @NotNull(message = "본문을 입력해 주세요.") LocalizedText bodyHtml,
        @Size(max = 50, message = "작성자는 50자 이하로 입력해 주세요.") String authorName,
        Boolean pinned,
        @NotNull(message = "공개 여부를 선택해 주세요.") Boolean published,
        Instant publishedAt) {
}
