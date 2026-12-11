package com.futureai.homepage.inquiry;

import jakarta.validation.constraints.Size;

/** 처리 상태·메모 변경. 보내지 않은 값(null)은 바꾸지 않는다. 메모를 지우려면 빈 문자열을 보낸다. */
public record InquiryPatchRequest(Inquiry.Status status,
                                  @Size(max = 2000, message = "메모는 2000자 이하로 입력해 주세요.") String adminMemo) {
}
