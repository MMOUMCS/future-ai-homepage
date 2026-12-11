package com.futureai.homepage.setting;

import com.futureai.homepage.admin.audit.AuditAction;
import com.futureai.homepage.admin.audit.AuditLogService;
import com.futureai.homepage.common.error.ApiException;
import com.futureai.homepage.common.error.FieldErrorItem;
import java.time.Clock;
import java.time.Instant;
import java.util.ArrayList;
import java.util.List;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class SiteSettingService {

    private final SiteSettingRepository repository;
    private final AuditLogService auditLogService;
    private final Clock clock;

    public SiteSettingService(SiteSettingRepository repository, AuditLogService auditLogService, Clock clock) {
        this.repository = repository;
        this.auditLogService = auditLogService;
        this.clock = clock;
    }

    @Transactional(readOnly = true)
    public SiteSettingForm get() {
        return SiteSettingForm.from(load());
    }

    /** 문의 알림을 받을 주소. 비어 있으면 null. */
    @Transactional(readOnly = true)
    public String inquiryNotifyEmail() {
        return load().getInquiryNotifyEmail();
    }

    @Transactional
    public SiteSettingForm update(SiteSettingForm form) {
        SiteSettingForm f = form.normalized();
        checkLengths(f);
        SiteSetting setting = load();
        setting.update(f, Instant.now(clock));
        auditLogService.record(AuditAction.SETTING_CHANGE, "SITE_SETTING", SiteSetting.ID);
        return SiteSettingForm.from(setting);
    }

    private SiteSetting load() {
        return repository.findById(SiteSetting.ID)
                .orElseThrow(() -> new IllegalStateException("site_setting row is missing"));
    }

    /** DB 컬럼 길이에 맞춘 검사 (한/영 칸별로 다르다). */
    private static void checkLengths(SiteSettingForm f) {
        List<FieldErrorItem> errors = new ArrayList<>();
        check(errors, "companyName", f.companyName().ko(), f.companyName().en(), 100);
        check(errors, "ceoName", f.ceoName().ko(), f.ceoName().en(), 50);
        check(errors, "address", f.address().ko(), f.address().en(), 300);
        check(errors, "footerSlogan", f.footerSlogan().ko(), f.footerSlogan().en(), 200);
        if (!errors.isEmpty()) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "입력값을 확인해 주세요.").with("errors", errors);
        }
    }

    private static void check(List<FieldErrorItem> errors, String field, String ko, String en, int max) {
        if (ko.length() > max || (en != null && en.length() > max)) {
            errors.add(new FieldErrorItem(field, max + "자 이하로 입력해 주세요."));
        }
    }
}
