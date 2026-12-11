package com.futureai.homepage.setting;

import com.futureai.homepage.common.i18n.LocalizedText;
import com.futureai.homepage.section.PageSectionService;
import java.util.Map;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RestController;
import tools.jackson.databind.node.ObjectNode;

/** 사이트 공통 정보: 푸터 회사 정보 + 공통 섹션(page_key=common). */
@RestController
public class PublicSiteController {

    public record PublicSite(LocalizedText companyName, LocalizedText ceoName, String businessRegNo, String tel,
                             String fax, String contactEmail, LocalizedText address, LocalizedText footerSlogan,
                             Map<String, ObjectNode> sections) {
    }

    private final SiteSettingService settingService;
    private final PageSectionService sectionService;

    public PublicSiteController(SiteSettingService settingService, PageSectionService sectionService) {
        this.settingService = settingService;
        this.sectionService = sectionService;
    }

    @GetMapping("/api/public/site")
    public PublicSite site() {
        SiteSettingForm s = settingService.get();
        return new PublicSite(s.companyName().withFallback(), s.ceoName().withFallback(), s.businessRegNo(), s.tel(),
                s.fax(), s.contactEmail(), s.address().withFallback(), s.footerSlogan().withFallback(),
                sectionService.publicSections("common"));
    }
}
