package com.futureai.homepage.common.api;

import jakarta.validation.constraints.NotNull;
import java.util.List;

/** 정렬 변경 요청: 보여줄 순서대로 전체 id. */
public record ReorderRequest(@NotNull(message = "순서를 보내 주세요.") List<@NotNull Long> ids) {
}
