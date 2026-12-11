package com.futureai.homepage.section;

import com.futureai.homepage.admin.audit.AuditAction;
import com.futureai.homepage.admin.audit.AuditLogService;
import com.futureai.homepage.common.content.ContentJson;
import com.futureai.homepage.common.content.ContentSchema;
import com.futureai.homepage.common.content.ContentValidator;
import com.futureai.homepage.common.error.ApiException;
import com.futureai.homepage.media.MediaUsageService;
import java.time.Clock;
import java.time.Instant;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.function.Function;
import java.util.stream.Collectors;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import tools.jackson.databind.node.ObjectNode;

@Service
public class PageSectionService {

    static final String OWNER_TYPE = "PAGE_SECTION";

    /** 관리자 화면용 섹션. 아직 저장한 적 없는 섹션은 빈 내용·숨김으로 내려간다. */
    public record AdminSection(String pageKey, String sectionKey, String label, ObjectNode content, boolean visible,
                               Instant updatedAt, ContentSchema schema) {
    }

    private final PageSectionRepository repository;
    private final ContentJson contentJson;
    private final MediaUsageService mediaUsageService;
    private final AuditLogService auditLogService;
    private final Clock clock;

    public PageSectionService(PageSectionRepository repository, ContentJson contentJson,
                              MediaUsageService mediaUsageService, AuditLogService auditLogService, Clock clock) {
        this.repository = repository;
        this.contentJson = contentJson;
        this.mediaUsageService = mediaUsageService;
        this.auditLogService = auditLogService;
        this.clock = clock;
    }

    /** 노출 중인 섹션: 섹션 키 → 내용 (정의 순서). */
    @Transactional(readOnly = true)
    public Map<String, ObjectNode> publicSections(String pageKey) {
        requirePage(pageKey);
        Map<String, PageSection> rows = byKey(pageKey);
        List<PageSection> visible = SectionSchemas.of(pageKey).stream()
                .map(d -> rows.get(d.sectionKey()))
                .filter(s -> s != null && s.isVisible())
                .toList();
        List<ObjectNode> contents = contentJson.forPublic(visible.stream().map(PageSection::getContent).toList());
        Map<String, ObjectNode> result = new LinkedHashMap<>();
        for (int i = 0; i < visible.size(); i++) {
            result.put(visible.get(i).getSectionKey(), contents.get(i));
        }
        return result;
    }

    @Transactional(readOnly = true)
    public List<AdminSection> adminSections(String pageKey) {
        requirePage(pageKey);
        Map<String, PageSection> rows = byKey(pageKey);
        return SectionSchemas.of(pageKey).stream().map(d -> toAdmin(pageKey, d, rows.get(d.sectionKey()))).toList();
    }

    @Transactional
    public AdminSection update(String pageKey, String sectionKey, SectionUpdateRequest request) {
        requirePage(pageKey);
        SectionSchemas.Def def = SectionSchemas.find(pageKey, sectionKey);
        if (def == null) {
            throw ApiException.badRequest("이 화면에 없는 섹션입니다.");
        }
        ContentValidator.Result result = ContentValidator.validate(def.schema(), request.content(), "content");
        contentJson.requireImages(result.images());
        PageSection section = repository.findByPageKeyAndSectionKey(pageKey, sectionKey)
                .orElseGet(() -> new PageSection(pageKey, sectionKey));
        section.update(contentJson.write(result.content()), request.visible(), Instant.now(clock));
        repository.save(section);
        String ownerId = pageKey + "/" + sectionKey;
        mediaUsageService.replace(OWNER_TYPE, ownerId, result.images().keySet());
        auditLogService.record(AuditAction.UPDATE, OWNER_TYPE, ownerId);
        return toAdmin(pageKey, def, section);
    }

    private AdminSection toAdmin(String pageKey, SectionSchemas.Def def, PageSection row) {
        ObjectNode content = contentJson.forAdmin(row == null ? "{}" : row.getContent());
        return new AdminSection(pageKey, def.sectionKey(), def.label(), content,
                row != null && row.isVisible(), row == null ? null : row.getUpdatedAt(), def.schema());
    }

    private Map<String, PageSection> byKey(String pageKey) {
        return repository.findByPageKey(pageKey).stream()
                .collect(Collectors.toMap(PageSection::getSectionKey, Function.identity()));
    }

    private static void requirePage(String pageKey) {
        if (!SectionSchemas.isPage(pageKey)) {
            throw ApiException.notFound("없는 화면입니다.");
        }
    }
}
