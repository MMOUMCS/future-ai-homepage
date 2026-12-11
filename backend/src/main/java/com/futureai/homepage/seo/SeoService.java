package com.futureai.homepage.seo;

import com.futureai.homepage.admin.audit.AuditAction;
import com.futureai.homepage.admin.audit.AuditLogService;
import com.futureai.homepage.common.error.ApiException;
import com.futureai.homepage.common.error.FormErrors;
import com.futureai.homepage.common.i18n.LocalizedText;
import com.futureai.homepage.media.ImageRef;
import com.futureai.homepage.media.MediaFile;
import com.futureai.homepage.media.MediaLookup;
import java.time.Clock;
import java.time.Instant;
import java.util.Comparator;
import java.util.List;
import java.util.Map;
import java.util.function.Function;
import java.util.stream.Collectors;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class SeoService {

    /** 관리자 화면에 보일 순서 */
    static final List<String> PAGE_KEYS = List.of("default", "home", "company", "business", "solution", "case",
            "notice", "contact");
    static final String DEFAULT = "default";

    public record SeoForm(LocalizedText title, LocalizedText description, LocalizedText keywords, Long ogImageId) {
    }

    public record AdminSeo(String pageKey, LocalizedText title, LocalizedText description, LocalizedText keywords,
                           Long ogImageId, ImageRef ogImage, Instant updatedAt) {
    }

    public record PublicSeo(LocalizedText title, LocalizedText description, LocalizedText keywords,
                            ImageRef ogImage) {
    }

    private final SeoPageRepository repository;
    private final MediaLookup mediaLookup;
    private final AuditLogService auditLogService;
    private final Clock clock;

    public SeoService(SeoPageRepository repository, MediaLookup mediaLookup, AuditLogService auditLogService,
                      Clock clock) {
        this.repository = repository;
        this.mediaLookup = mediaLookup;
        this.auditLogService = auditLogService;
        this.clock = clock;
    }

    /** 비어 있는 칸은 default 화면 값으로, 빈 영문은 국문으로 채운다. 모두 비면 null. */
    @Transactional(readOnly = true)
    public PublicSeo publicGet(String pageKey) {
        Map<String, SeoPage> pages = byKey();
        SeoPage page = pages.get(pageKey);
        if (page == null) {
            throw ApiException.notFound("없는 화면입니다.");
        }
        SeoPage fallback = pages.get(DEFAULT);
        return new PublicSeo(
                pick(page.getTitle(), fallback.getTitle()),
                pick(page.getDescription(), fallback.getDescription()),
                pick(page.getKeywords(), fallback.getKeywords()),
                ImageRef.publicOf(page.getOgImage() != null ? page.getOgImage() : fallback.getOgImage()));
    }

    @Transactional(readOnly = true)
    public List<AdminSeo> adminList() {
        return repository.findAllWithImage().stream()
                .sorted(Comparator.comparingInt(p -> PAGE_KEYS.indexOf(p.getPageKey())))
                .map(SeoService::toAdmin).toList();
    }

    @Transactional
    public AdminSeo update(String pageKey, SeoForm form) {
        SeoPage page = repository.findById(pageKey).orElseThrow(() -> ApiException.notFound("없는 화면입니다."));
        FormErrors errors = new FormErrors();
        LocalizedText title = errors.lt("title", form.title(), 70, false);
        LocalizedText description = errors.lt("description", form.description(), 200, false);
        LocalizedText keywords = errors.lt("keywords", form.keywords(), 300, false);
        MediaFile ogImage = mediaLookup.optional(form.ogImageId(), "ogImageId", errors);
        errors.throwIfAny();
        page.update(title, description, keywords, ogImage, Instant.now(clock));
        auditLogService.record(AuditAction.UPDATE, "SEO", pageKey);
        return toAdmin(page);
    }

    private Map<String, SeoPage> byKey() {
        return repository.findAllWithImage().stream().collect(Collectors.toMap(SeoPage::getPageKey, Function.identity()));
    }

    private static LocalizedText pick(LocalizedText own, LocalizedText fallback) {
        LocalizedText text = own.ko().isEmpty() ? fallback : own;
        return text.ko().isEmpty() ? null : text.withFallback();
    }

    private static AdminSeo toAdmin(SeoPage p) {
        ImageRef image = ImageRef.of(p.getOgImage());
        return new AdminSeo(p.getPageKey(), p.getTitle(), p.getDescription(), p.getKeywords(),
                image == null ? null : image.id(), image, p.getUpdatedAt());
    }
}
