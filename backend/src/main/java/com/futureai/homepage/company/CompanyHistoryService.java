package com.futureai.homepage.company;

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
import java.util.ArrayList;
import java.util.List;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import tools.jackson.core.type.TypeReference;
import tools.jackson.databind.json.JsonMapper;

@Service
public class CompanyHistoryService {

    private static final String AUDIT_TYPE = "COMPANY_HISTORY";
    private static final TypeReference<List<LocalizedText>> ITEMS = new TypeReference<>() {
    };

    public record AdminHistory(Long id, int year, LocalizedText title, List<LocalizedText> items, Long imageId,
                               ImageRef image, int sortOrder, boolean visible, Instant createdAt, Instant updatedAt) {
    }

    public record PublicHistory(Long id, int year, LocalizedText title, List<LocalizedText> items, ImageRef image) {
    }

    private final CompanyHistoryRepository repository;
    private final MediaLookup mediaLookup;
    private final JsonMapper jsonMapper;
    private final AuditLogService auditLogService;
    private final Clock clock;

    public CompanyHistoryService(CompanyHistoryRepository repository, MediaLookup mediaLookup, JsonMapper jsonMapper,
                                 AuditLogService auditLogService, Clock clock) {
        this.repository = repository;
        this.mediaLookup = mediaLookup;
        this.jsonMapper = jsonMapper;
        this.auditLogService = auditLogService;
        this.clock = clock;
    }

    @Transactional(readOnly = true)
    public List<PublicHistory> publicList() {
        return repository.findVisible().stream().map(h -> new PublicHistory(h.getId(), h.getYear(),
                h.getTitle().withFallback(), items(h).stream().map(LocalizedText::withFallback).toList(),
                ImageRef.publicOf(h.getImage()))).toList();
    }

    @Transactional(readOnly = true)
    public List<AdminHistory> adminList() {
        return repository.findAllOrdered().stream().map(this::toAdmin).toList();
    }

    @Transactional
    public AdminHistory create(HistoryForm form) {
        Instant now = Instant.now(clock);
        CompanyHistory history = new CompanyHistory(now);
        apply(history, form, now);
        repository.save(history);
        auditLogService.record(AuditAction.CREATE, AUDIT_TYPE, history.getId());
        return toAdmin(history);
    }

    @Transactional
    public AdminHistory update(Long id, HistoryForm form) {
        CompanyHistory history = repository.findById(id)
                .orElseThrow(() -> ApiException.notFound("연혁을 찾을 수 없습니다."));
        apply(history, form, Instant.now(clock));
        auditLogService.record(AuditAction.UPDATE, AUDIT_TYPE, id);
        return toAdmin(history);
    }

    @Transactional
    public void delete(Long id) {
        repository.delete(repository.findById(id)
                .orElseThrow(() -> ApiException.notFound("연혁을 찾을 수 없습니다.")));
        auditLogService.record(AuditAction.DELETE, AUDIT_TYPE, id);
    }

    private void apply(CompanyHistory history, HistoryForm form, Instant now) {
        FormErrors errors = new FormErrors();
        LocalizedText title = errors.lt("title", form.title(), 100, true);
        List<LocalizedText> items = new ArrayList<>();
        List<LocalizedText> input = form.items() == null ? List.of() : form.items();
        for (int i = 0; i < input.size(); i++) {
            items.add(errors.lt("items[" + i + "]", input.get(i), 200, true));
        }
        MediaFile image = mediaLookup.optional(form.imageId(), "imageId", errors);
        errors.throwIfAny();
        history.update(form.year(), title, jsonMapper.writeValueAsString(items), image,
                form.sortOrder() == null ? 0 : form.sortOrder(), form.visible(), now);
    }

    private AdminHistory toAdmin(CompanyHistory h) {
        ImageRef image = ImageRef.of(h.getImage());
        return new AdminHistory(h.getId(), h.getYear(), h.getTitle(), items(h), image == null ? null : image.id(),
                image, h.getSortOrder(), h.isVisible(), h.getCreatedAt(), h.getUpdatedAt());
    }

    private List<LocalizedText> items(CompanyHistory h) {
        return jsonMapper.readValue(h.getItems(), ITEMS);
    }
}
