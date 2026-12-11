package com.futureai.homepage.inquiry;

import java.time.Instant;
import java.time.ZoneOffset;

public final class InquiryResponses {

    private InquiryResponses() {
    }

    public record AdminInquiry(Long id, Inquiry.Category category, String productInterest, String name,
                               String organization, String email, String phone, String message, String lang,
                               Instant privacyConsentAt, String privacyPolicyVersion, String clientIp,
                               Inquiry.Status status, String adminMemo, Inquiry.NotifyStatus notifyStatus,
                               Instant notifiedAt, Instant createdAt, Instant purgeAt) {
        static AdminInquiry from(Inquiry i) {
            return new AdminInquiry(i.getId(), i.getCategory(), i.getProductInterest(), i.getName(),
                    i.getOrganization(), i.getEmail(), i.getPhone(), i.getMessage(), i.getLang(),
                    i.getPrivacyConsentAt(), i.getPrivacyPolicyVersion(), i.getClientIp(), i.getStatus(),
                    i.getAdminMemo(), i.getNotifyStatus(), i.getNotifiedAt(), i.getCreatedAt(),
                    InquiryResponses.purgeAt(i.getCreatedAt()));
        }
    }

    /** 자동 파기 예정 시각: 접수 + 3년. */
    static Instant purgeAt(Instant createdAt) {
        return createdAt.atOffset(ZoneOffset.UTC).plusYears(InquiryService.RETENTION_YEARS).toInstant();
    }

    public record InquirySummary(long newCount, long notifyFailedCount) {
    }
}
