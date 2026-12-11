package com.futureai.homepage.setting;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import java.time.Instant;

/** 사이트 설정. 행은 id=1 하나만 있다 (V2 마이그레이션이 만든다). */
@Entity
@Table(name = "site_setting")
public class SiteSetting {

    public static final short ID = 1;

    @Id
    private Short id;

    @Column(name = "inquiry_notify_email", length = 254)
    private String inquiryNotifyEmail;

    @Column(name = "company_name_ko", nullable = false, length = 100)
    private String companyNameKo;

    @Column(name = "company_name_en", length = 100)
    private String companyNameEn;

    @Column(name = "ceo_name_ko", nullable = false, length = 50)
    private String ceoNameKo;

    @Column(name = "ceo_name_en", length = 50)
    private String ceoNameEn;

    @Column(name = "business_reg_no", nullable = false, length = 20)
    private String businessRegNo;

    @Column(nullable = false, length = 30)
    private String tel;

    @Column(length = 30)
    private String fax;

    @Column(name = "contact_email", nullable = false, length = 254)
    private String contactEmail;

    @Column(name = "address_ko", nullable = false, length = 300)
    private String addressKo;

    @Column(name = "address_en", length = 300)
    private String addressEn;

    @Column(name = "footer_slogan_ko", nullable = false, length = 200)
    private String footerSloganKo;

    @Column(name = "footer_slogan_en", length = 200)
    private String footerSloganEn;

    @Column(name = "updated_at", nullable = false)
    private Instant updatedAt;

    protected SiteSetting() {
    }

    public void update(SiteSettingForm f, Instant now) {
        this.inquiryNotifyEmail = f.inquiryNotifyEmail();
        this.companyNameKo = f.companyName().ko();
        this.companyNameEn = f.companyName().en();
        this.ceoNameKo = f.ceoName().ko();
        this.ceoNameEn = f.ceoName().en();
        this.businessRegNo = f.businessRegNo();
        this.tel = f.tel();
        this.fax = f.fax();
        this.contactEmail = f.contactEmail();
        this.addressKo = f.address().ko();
        this.addressEn = f.address().en();
        this.footerSloganKo = f.footerSlogan().ko();
        this.footerSloganEn = f.footerSlogan().en();
        this.updatedAt = now;
    }

    public String getInquiryNotifyEmail() {
        return inquiryNotifyEmail;
    }

    public String getCompanyNameKo() {
        return companyNameKo;
    }

    public String getCompanyNameEn() {
        return companyNameEn;
    }

    public String getCeoNameKo() {
        return ceoNameKo;
    }

    public String getCeoNameEn() {
        return ceoNameEn;
    }

    public String getBusinessRegNo() {
        return businessRegNo;
    }

    public String getTel() {
        return tel;
    }

    public String getFax() {
        return fax;
    }

    public String getContactEmail() {
        return contactEmail;
    }

    public String getAddressKo() {
        return addressKo;
    }

    public String getAddressEn() {
        return addressEn;
    }

    public String getFooterSloganKo() {
        return footerSloganKo;
    }

    public String getFooterSloganEn() {
        return footerSloganEn;
    }

    public Instant getUpdatedAt() {
        return updatedAt;
    }
}
