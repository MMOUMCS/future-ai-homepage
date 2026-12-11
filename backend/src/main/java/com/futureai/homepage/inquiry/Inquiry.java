package com.futureai.homepage.inquiry;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import java.time.Instant;

@Entity
@Table(name = "inquiry")
public class Inquiry {

    public enum Category { PRODUCT, SUPPORT, PARTNERSHIP }

    public enum Status { NEW, IN_PROGRESS, DONE }

    public enum NotifyStatus { PENDING, SENT, FAILED, SKIPPED }

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 20)
    private Category category;

    @Column(name = "product_interest", length = 50)
    private String productInterest;

    @Column(nullable = false, length = 50)
    private String name;

    @Column(length = 100)
    private String organization;

    @Column(nullable = false, length = 254)
    private String email;

    @Column(length = 30)
    private String phone;

    @Column(nullable = false, length = 5000)
    private String message;

    @Column(nullable = false, length = 2)
    private String lang;

    @Column(name = "privacy_consent", nullable = false)
    private boolean privacyConsent;

    @Column(name = "privacy_consent_at", nullable = false)
    private Instant privacyConsentAt;

    @Column(name = "privacy_policy_version", nullable = false, length = 20)
    private String privacyPolicyVersion;

    @Column(name = "client_ip", nullable = false, length = 45)
    private String clientIp;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 20)
    private Status status = Status.NEW;

    @Column(name = "admin_memo", length = 2000)
    private String adminMemo;

    @Enumerated(EnumType.STRING)
    @Column(name = "notify_status", nullable = false, length = 20)
    private NotifyStatus notifyStatus = NotifyStatus.PENDING;

    @Column(name = "notified_at")
    private Instant notifiedAt;

    @Column(name = "created_at", nullable = false, updatable = false)
    private Instant createdAt;

    @Column(name = "updated_at", nullable = false)
    private Instant updatedAt;

    protected Inquiry() {
    }

    public Inquiry(Category category, String productInterest, String name, String organization, String email,
                   String phone, String message, String lang, String privacyPolicyVersion, String clientIp,
                   Instant now) {
        this.category = category;
        this.productInterest = productInterest;
        this.name = name;
        this.organization = organization;
        this.email = email;
        this.phone = phone;
        this.message = message;
        this.lang = lang;
        this.privacyConsent = true;
        this.privacyConsentAt = now;
        this.privacyPolicyVersion = privacyPolicyVersion;
        this.clientIp = clientIp;
        this.createdAt = now;
        this.updatedAt = now;
    }

    public void changeHandling(Status status, String adminMemo, Instant now) {
        this.status = status;
        this.adminMemo = adminMemo;
        this.updatedAt = now;
    }

    public void markNotified(NotifyStatus result, Instant now) {
        this.notifyStatus = result;
        this.notifiedAt = result == NotifyStatus.SENT ? now : null;
    }

    public Long getId() {
        return id;
    }

    public Category getCategory() {
        return category;
    }

    public String getProductInterest() {
        return productInterest;
    }

    public String getName() {
        return name;
    }

    public String getOrganization() {
        return organization;
    }

    public String getEmail() {
        return email;
    }

    public String getPhone() {
        return phone;
    }

    public String getMessage() {
        return message;
    }

    public String getLang() {
        return lang;
    }

    public Instant getPrivacyConsentAt() {
        return privacyConsentAt;
    }

    public String getPrivacyPolicyVersion() {
        return privacyPolicyVersion;
    }

    public String getClientIp() {
        return clientIp;
    }

    public Status getStatus() {
        return status;
    }

    public String getAdminMemo() {
        return adminMemo;
    }

    public NotifyStatus getNotifyStatus() {
        return notifyStatus;
    }

    public Instant getNotifiedAt() {
        return notifiedAt;
    }

    public Instant getCreatedAt() {
        return createdAt;
    }

    public Instant getUpdatedAt() {
        return updatedAt;
    }
}
