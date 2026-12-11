package com.futureai.homepage.inquiry;

/** 문의가 저장되면 발행한다. 커밋 후 알림 메일을 보낸다. */
public record InquiryCreatedEvent(Long inquiryId) {
}
