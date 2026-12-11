package com.futureai.homepage.cases;

import com.futureai.homepage.admin.audit.AuditAction;
import com.futureai.homepage.admin.audit.AuditLogService;
import com.futureai.homepage.common.api.SortOrders;
import com.futureai.homepage.common.content.DesignOptions;
import com.futureai.homepage.common.error.ApiException;
import com.futureai.homepage.common.error.FormErrors;
import com.futureai.homepage.common.i18n.LocalizedText;
import com.futureai.homepage.common.text.Texts;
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

/** 메인 화면 구축사례 카드 (대표 프로젝트 FEATURED, 흐르는 카드 MAJOR) */
@Service
public class HomeCaseService {

    private static final String AUDIT_TYPE = "HOME_CASE";

    public record AdminHomeCase(Long id, HomeCase.Kind kind, int sortOrder, LocalizedText client,
                                LocalizedText title, LocalizedText summary, LocalizedText period,
                                LocalizedText field, Long imageId, ImageRef image, String icon, String scene,
                                Integer progress, boolean visible, Instant createdAt, Instant updatedAt) {
    }

    public record PublicHomeCase(Long id, LocalizedText client, LocalizedText title, LocalizedText summary,
                                 LocalizedText period, LocalizedText field, ImageRef image, String icon,
                                 String scene, Integer progress) {
    }

    private final HomeCaseRepository repository;
    private final MediaLookup mediaLookup;
    private final AuditLogService auditLogService;
    private final Clock clock;

    public HomeCaseService(HomeCaseRepository repository, MediaLookup mediaLookup, AuditLogService auditLogService,
                           Clock clock) {
        this.repository = repository;
        this.mediaLookup = mediaLookup;
        this.auditLogService = auditLogService;
        this.clock = clock;
    }

    @Transactional(readOnly = true)
    public List<PublicHomeCase> publicList(HomeCase.Kind kind) {
        return repository.findVisible(kind).stream().map(h -> new PublicHomeCase(h.getId(), fb(h.getClient()),
                fb(h.getTitle()), fb(h.getSummary()), fb(h.getPeriod()), fb(h.getField()),
                ImageRef.publicOf(h.getImage()), h.getIcon(), h.getScene(), h.getProgress())).toList();
    }

    @Transactional(readOnly = true)
    public List<AdminHomeCase> adminList(HomeCase.Kind kind) {
        return repository.findByKindOrdered(kind).stream().map(HomeCaseService::toAdmin).toList();
    }

    @Transactional
    public AdminHomeCase create(HomeCaseForm form) {
        if (form.kind() == null) {
            FormErrors errors = new FormErrors();
            errors.add("kind", "카드 종류를 골라 주세요.");
            errors.throwIfAny();
        }
        Instant now = Instant.now(clock);
        HomeCase homeCase = new HomeCase(form.kind(), repository.maxSortOrder(form.kind()) + 1, now);
        apply(homeCase, form, now);
        repository.save(homeCase);
        auditLogService.record(AuditAction.CREATE, AUDIT_TYPE, homeCase.getId());
        return toAdmin(homeCase);
    }

    @Transactional
    public AdminHomeCase update(Long id, HomeCaseForm form) {
        HomeCase homeCase = get(id);
        apply(homeCase, form, Instant.now(clock));
        auditLogService.record(AuditAction.UPDATE, AUDIT_TYPE, id);
        return toAdmin(homeCase);
    }

    @Transactional
    public void delete(Long id) {
        repository.delete(get(id));
        auditLogService.record(AuditAction.DELETE, AUDIT_TYPE, id);
    }

    /** 같은 종류 안에서 순서를 바꾼다. */
    @Transactional
    public void reorder(HomeCase.Kind kind, List<Long> ids) {
        List<HomeCase> all = repository.findByKindOrdered(kind);
        SortOrders.requireSameSet(ids, all.stream().map(HomeCase::getId).toList());
        Map<Long, HomeCase> byId = all.stream().collect(Collectors.toMap(HomeCase::getId, Function.identity()));
        for (int i = 0; i < ids.size(); i++) {
            byId.get(ids.get(i)).changeSortOrder(i + 1);
        }
        auditLogService.record(AuditAction.UPDATE, AUDIT_TYPE, "order-" + kind);
    }

    private HomeCase get(Long id) {
        return repository.findById(id).orElseThrow(() -> ApiException.notFound("카드를 찾을 수 없습니다."));
    }

    private void apply(HomeCase h, HomeCaseForm form, Instant now) {
        FormErrors errors = new FormErrors();
        LocalizedText client = errors.lt("client", form.client(), 100, true);
        LocalizedText title = errors.lt("title", form.title(), 200, true);
        LocalizedText summary = errors.lt("summary", form.summary(), 500, false);
        LocalizedText period = errors.lt("period", form.period(), 100, false);
        LocalizedText field = errors.lt("field", form.field(), 100, false);
        String icon = Texts.blankToNull(form.icon()) == null ? "bldg" : form.icon().strip();
        if (!DesignOptions.ORG_ICONS.contains(icon)) {
            errors.add("icon", "정해진 아이콘 중에서 골라 주세요.");
        }
        String scene = Texts.blankToNull(form.scene()) == null ? "gov" : form.scene().strip();
        if (!DesignOptions.SCENES.contains(scene)) {
            errors.add("scene", "정해진 배경 중에서 골라 주세요.");
        }
        MediaFile image = mediaLookup.optional(form.imageId(), "imageId", errors);
        errors.throwIfAny();
        h.update(new HomeCase.Values(client, title, summary, period, field, image, icon, scene, form.progress(),
                form.visible()), now);
    }

    private static AdminHomeCase toAdmin(HomeCase h) {
        ImageRef image = ImageRef.of(h.getImage());
        return new AdminHomeCase(h.getId(), h.getKind(), h.getSortOrder(), h.getClient(), h.getTitle(),
                h.getSummary(), h.getPeriod(), h.getField(), image == null ? null : image.id(), image, h.getIcon(),
                h.getScene(), h.getProgress(), h.isVisible(), h.getCreatedAt(), h.getUpdatedAt());
    }

    private static LocalizedText fb(LocalizedText text) {
        return text.ko().isEmpty() ? null : text.withFallback();
    }
}
