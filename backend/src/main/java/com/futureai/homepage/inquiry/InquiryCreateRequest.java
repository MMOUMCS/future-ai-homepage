package com.futureai.homepage.inquiry;

import jakarta.validation.constraints.AssertTrue;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

/** 문의 접수 요청 (OpenAPI InquiryCreateRequest). website는 봇 차단용 숨김 칸이다. */
public record InquiryCreateRequest(
        @NotNull(message = "문의 분류를 선택해 주세요.") Inquiry.Category category,
        @Size(max = 50) @Pattern(regexp = "^[a-z0-9-]+$", message = "제품 값이 올바르지 않습니다.") String productInterest,
        @NotBlank(message = "이름을 입력해 주세요.") @Size(max = 50, message = "이름은 50자 이하로 입력해 주세요.") String name,
        @Size(max = 100, message = "기관·회사명은 100자 이하로 입력해 주세요.") String organization,
        @NotBlank(message = "메일 주소를 입력해 주세요.") @Email(message = "메일 주소 형식이 아닙니다.")
        @Size(max = 254, message = "메일 주소가 너무 깁니다.") String email,
        @Size(max = 30, message = "연락처는 30자 이하로 입력해 주세요.")
        @Pattern(regexp = "^[0-9+\\-() ]*$", message = "연락처는 숫자와 + - ( ) 만 쓸 수 있습니다.") String phone,
        @NotBlank(message = "문의 내용을 입력해 주세요.") @Size(max = 5000, message = "문의 내용은 5000자 이하로 입력해 주세요.") String message,
        @NotNull(message = "개인정보 수집·이용에 동의해 주세요.")
        @AssertTrue(message = "개인정보 수집·이용에 동의해 주세요.") Boolean privacyConsent,
        @NotNull @Pattern(regexp = "^(ko|en)$", message = "언어 값이 올바르지 않습니다.") String lang,
        String website) {
}
