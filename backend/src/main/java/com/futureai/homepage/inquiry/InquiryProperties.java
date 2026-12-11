package com.futureai.homepage.inquiry;

import java.time.Duration;
import org.springframework.boot.context.properties.ConfigurationProperties;
import org.springframework.boot.context.properties.bind.DefaultValue;

/**
 * 문의 설정 (app.inquiry.*).
 *
 * @param privacyPolicyVersion 문의 폼이 안내하는 개인정보 처리방침 버전. 동의 기록에 함께 저장한다.
 * @param rateLimitCount       같은 IP가 rateLimitWindow 안에 보낼 수 있는 건수
 * @param mailFrom             알림 메일 보내는 사람 주소. 비우면 메일을 보내지 않는다.
 * @param adminUrl             알림 메일에 넣을 관리자 문의 화면 주소
 */
@ConfigurationProperties("app.inquiry")
public record InquiryProperties(
        @DefaultValue("2026-12-01") String privacyPolicyVersion,
        @DefaultValue("5") int rateLimitCount,
        @DefaultValue("10m") Duration rateLimitWindow,
        @DefaultValue("") String mailFrom,
        @DefaultValue("") String adminUrl) {
}
