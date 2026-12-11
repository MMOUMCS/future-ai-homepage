package com.futureai.homepage.popup;

import com.futureai.homepage.admin.audit.AuditAction;
import com.futureai.homepage.admin.audit.AuditLogService;
import com.futureai.homepage.common.api.SortOrders;
import com.futureai.homepage.common.error.ApiException;
import com.futureai.homepage.common.error.FieldErrorItem;
import com.futureai.homepage.common.text.Texts;
import com.futureai.homepage.media.MediaFile;
import com.futureai.homepage.media.MediaFileRepository;
import com.futureai.homepage.popup.PopupResponses.AdminPopup;
import com.futureai.homepage.popup.PopupResponses.PublicPopup;
import java.time.Clock;
import java.time.Instant;
import java.util.List;
import java.util.Map;
import java.util.function.Function;
import java.util.stream.Collectors;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class PopupService {

    private static final String AUDIT_TYPE = "POPUP";
    private static final int MAX_ALT = 200;

    private final PopupRepository repository;
    private final MediaFileRepository mediaRepository;
    private final AuditLogService auditLogService;
    private final Clock clock;

    public PopupService(PopupRepository repository, MediaFileRepository mediaRepository,
                        AuditLogService auditLogService, Clock clock) {
        this.repository = repository;
        this.mediaRepository = mediaRepository;
        this.auditLogService = auditLogService;
        this.clock = clock;
    }

    @Transactional(readOnly = true)
    public List<PublicPopup> publicList() {
        return repository.findVisible(Instant.now(clock)).stream().map(PublicPopup::from).toList();
    }

    @Transactional(readOnly = true)
    public List<AdminPopup> adminList() {
        return repository.findAllOrdered().stream().map(AdminPopup::from).toList();
    }

    @Transactional
    public AdminPopup create(PopupForm form) {
        Instant now = Instant.now(clock);
        Popup popup = new Popup(repository.maxSortOrder() + 1, now);
        apply(popup, form, now);
        repository.save(popup);
        auditLogService.record(AuditAction.CREATE, AUDIT_TYPE, popup.getId());
        return AdminPopup.from(popup);
    }

    @Transactional
    public AdminPopup update(Long id, PopupForm form) {
        Popup popup = get(id);
        apply(popup, form, Instant.now(clock));
        auditLogService.record(AuditAction.UPDATE, AUDIT_TYPE, id);
        return AdminPopup.from(popup);
    }

    @Transactional
    public void delete(Long id) {
        repository.delete(get(id));
        auditLogService.record(AuditAction.DELETE, AUDIT_TYPE, id);
    }

    @Transactional
    public void reorder(List<Long> ids) {
        List<Popup> all = repository.findAll();
        SortOrders.requireSameSet(ids, all.stream().map(Popup::getId).toList());
        Map<Long, Popup> byId = all.stream().collect(Collectors.toMap(Popup::getId, Function.identity()));
        for (int i = 0; i < ids.size(); i++) {
            byId.get(ids.get(i)).changeSortOrder(i + 1);
        }
        auditLogService.record(AuditAction.UPDATE, AUDIT_TYPE, "order");
    }

    private Popup get(Long id) {
        return repository.findById(id).orElseThrow(() -> ApiException.notFound("팝업을 찾을 수 없습니다."));
    }

    private void apply(Popup popup, PopupForm form, Instant now) {
        if (form.endsAt() != null && !form.endsAt().isAfter(form.startsAt())) {
            throw invalid("endsAt", "종료 일시는 시작 일시보다 뒤여야 합니다.");
        }
        String altKo = form.alt() == null ? "" : Texts.trimToEmpty(form.alt().ko());
        String altEn = form.alt() == null ? null : Texts.blankToNull(form.alt().en());
        if (altKo.length() > MAX_ALT || (altEn != null && altEn.length() > MAX_ALT)) {
            throw invalid("alt", "대체 텍스트는 200자 이하로 입력해 주세요.");
        }
        MediaFile image = media(form.imageId(), "imageId");
        MediaFile imageEn = form.imageEnId() == null ? null : media(form.imageEnId(), "imageEnId");
        String link = Texts.blankToNull(form.linkUrl());
        popup.update(form.title().strip(), image, imageEn, altKo, altEn, link,
                link != null && Boolean.TRUE.equals(form.openInNewTab()), form.startsAt(), form.endsAt(),
                form.active(), now);
    }

    private MediaFile media(Long id, String field) {
        return mediaRepository.findById(id).orElseThrow(() -> invalid(field, "선택한 이미지를 찾을 수 없습니다."));
    }

    private static ApiException invalid(String field, String message) {
        return new ApiException(HttpStatus.BAD_REQUEST, "입력값을 확인해 주세요.")
                .with("errors", List.of(new FieldErrorItem(field, message)));
    }
}
