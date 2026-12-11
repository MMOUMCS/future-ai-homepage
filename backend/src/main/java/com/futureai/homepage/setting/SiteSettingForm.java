package com.futureai.homepage.setting;

import com.futureai.homepage.common.i18n.LocalizedText;
import com.futureai.homepage.common.text.Texts;
import jakarta.validation.Valid;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;
import java.time.Instant;

/** 사이트 설정 요청·응답 (OpenAPI SiteSetting). updatedAt은 응답에만 쓴다. */
public record SiteSettingForm(
        @Email(message = "메일 주소 형식이 아닙니다.") @Size(max = 254) String inquiryNotifyEmail,
        @NotNull(message = "회사명을 입력해 주세요.") @Valid LocalizedText companyName,
        @NotNull(message = "대표자명을 입력해 주세요.") @Valid LocalizedText ceoName,
        @NotNull @Size(max = 20, message = "사업자등록번호는 20자 이하로 입력해 주세요.") String businessRegNo,
        @NotNull @Size(max = 30, message = "전화번호는 30자 이하로 입력해 주세요.")
        @Pattern(regexp = "^[0-9+\\-() ]*$", message = "전화번호는 숫자와 + - ( ) 만 쓸 수 있습니다.") String tel,
        @Size(max = 30, message = "팩스는 30자 이하로 입력해 주세요.")
        @Pattern(regexp = "^[0-9+\\-() ]*$", message = "팩스는 숫자와 + - ( ) 만 쓸 수 있습니다.") String fax,
        @NotNull @Email(message = "메일 주소 형식이 아닙니다.") @Size(max = 254) String contactEmail,
        @NotNull(message = "주소를 입력해 주세요.") @Valid LocalizedText address,
        @NotNull(message = "푸터 문구를 입력해 주세요.") @Valid LocalizedText footerSlogan,
        Instant updatedAt) {

    static SiteSettingForm from(SiteSetting s) {
        return new SiteSettingForm(s.getInquiryNotifyEmail(), new LocalizedText(s.getCompanyNameKo(), s.getCompanyNameEn()),
                new LocalizedText(s.getCeoNameKo(), s.getCeoNameEn()), s.getBusinessRegNo(), s.getTel(), s.getFax(),
                s.getContactEmail(), new LocalizedText(s.getAddressKo(), s.getAddressEn()),
                new LocalizedText(s.getFooterSloganKo(), s.getFooterSloganEn()), s.getUpdatedAt());
    }

    /** 앞뒤 공백 제거, 선택 항목의 빈 값은 null. */
    SiteSettingForm normalized() {
        return new SiteSettingForm(Texts.blankToNull(inquiryNotifyEmail), clean(companyName), clean(ceoName),
                Texts.trimToEmpty(businessRegNo), Texts.trimToEmpty(tel), Texts.blankToNull(fax),
                Texts.trimToEmpty(contactEmail), clean(address), clean(footerSlogan), updatedAt);
    }

    private static LocalizedText clean(LocalizedText text) {
        return new LocalizedText(Texts.trimToEmpty(text.ko()), Texts.blankToNull(text.en()));
    }
}
