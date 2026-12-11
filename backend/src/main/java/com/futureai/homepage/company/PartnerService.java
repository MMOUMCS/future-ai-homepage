package com.futureai.homepage.company;

import com.futureai.homepage.admin.audit.AuditAction;
import com.futureai.homepage.admin.audit.AuditLogService;
import com.futureai.homepage.common.api.SortOrders;
import com.futureai.homepage.common.content.DesignOptions;
import com.futureai.homepage.common.error.ApiException;
import com.futureai.homepage.common.error.FormErrors;
import com.futureai.homepage.common.i18n.LocalizedText;
import com.futureai.homepage.media.ImageRef;
import com.futureai.homepage.media.MediaFile;
import com.futureai.homepage.media.MediaLookup;
import java.time.Clock;
import java.time.Instant;
import java.util.List;
import java.util.Map;
import java.util.function.Function;
import java.util.stream.Collectors;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class PartnerService {

    private static final String AUDIT_TYPE = "PARTNER";

    public record AdminPartner(Long id, int sortOrder, LocalizedText name, Long logoImageId, ImageRef logo,
                               String icon, boolean visible, Instant createdAt, Instant updatedAt) {
    }

    public record PublicPartner(Long id, LocalizedText name, ImageRef logo, String icon) {
    }

    private final PartnerRepository repository;
    private final MediaLookup mediaLookup;
    private final AuditLogService auditLogService;
    private final Clock clock;

    public PartnerService(PartnerRepository repository, MediaLookup mediaLookup, AuditLogService auditLogService,
                          Clock clock) {
        this.repository = repository;
        this.mediaLookup = mediaLookup;
        this.auditLogService = auditLogService;
        this.clock = clock;
    }

    @Transactional(readOnly = true)
    public List<PublicPartner> publicList() {
        return repository.findVisible().stream().map(p -> new PublicPartner(p.getId(), p.getName().withFallback(),
                ImageRef.publicOf(p.getLogo()), p.getIcon())).toList();
    }

    @Transactional(readOnly = true)
    public List<AdminPartner> adminList() {
        return repository.findAllOrdered().stream().map(PartnerService::toAdmin).toList();
    }

    @Transactional
    public AdminPartner create(PartnerForm form) {
        Instant now = Instant.now(clock);
        Partner partner = new Partner(repository.maxSortOrder() + 1, now);
        apply(partner, form, now);
        repository.save(partner);
        auditLogService.record(AuditAction.CREATE, AUDIT_TYPE, partner.getId());
        return toAdmin(partner);
    }

    @Transactional
    public AdminPartner update(Long id, PartnerForm form) {
        Partner partner = get(id);
        apply(partner, form, Instant.now(clock));
        auditLogService.record(AuditAction.UPDATE, AUDIT_TYPE, id);
        return toAdmin(partner);
    }

    @Transactional
    public void delete(Long id) {
        repository.delete(get(id));
        auditLogService.record(AuditAction.DELETE, AUDIT_TYPE, id);
    }

    @Transactional
    public void reorder(List<Long> ids) {
        List<Partner> all = repository.findAll();
        SortOrders.requireSameSet(ids, all.stream().map(Partner::getId).toList());
        Map<Long, Partner> byId = all.stream().collect(Collectors.toMap(Partner::getId, Function.identity()));
        for (int i = 0; i < ids.size(); i++) {
            byId.get(ids.get(i)).changeSortOrder(i + 1);
        }
        auditLogService.record(AuditAction.UPDATE, AUDIT_TYPE, "order");
    }

    private Partner get(Long id) {
        return repository.findById(id).orElseThrow(() -> ApiException.notFound("협력 기관을 찾을 수 없습니다."));
    }

    private void apply(Partner partner, PartnerForm form, Instant now) {
        FormErrors errors = new FormErrors();
        LocalizedText name = errors.lt("name", form.name(), 100, true);
        String icon = form.icon() == null || form.icon().isBlank() ? "bldg" : form.icon().strip();
        if (!DesignOptions.ORG_ICONS.contains(icon)) {
            errors.add("icon", "정해진 아이콘 중에서 골라 주세요.");
        }
        MediaFile logo = mediaLookup.optional(form.logoImageId(), "logoImageId", errors);
        errors.throwIfAny();
        partner.update(name, logo, icon, form.visible(), now);
    }

    private static AdminPartner toAdmin(Partner p) {
        ImageRef logo = ImageRef.of(p.getLogo());
        return new AdminPartner(p.getId(), p.getSortOrder(), p.getName(), logo == null ? null : logo.id(), logo,
                p.getIcon(), p.isVisible(), p.getCreatedAt(), p.getUpdatedAt());
    }
}
