package com.futureai.homepage.notice;

import com.futureai.homepage.admin.audit.AuditAction;
import com.futureai.homepage.admin.audit.AuditLogService;
import com.futureai.homepage.common.api.PageRequests;
import com.futureai.homepage.common.api.PageResponse;
import com.futureai.homepage.common.error.ApiException;
import com.futureai.homepage.common.error.FieldErrorItem;
import com.futureai.homepage.common.text.Texts;
import com.futureai.homepage.media.MediaUsageService;
import com.futureai.homepage.notice.NoticeResponses.AdminNotice;
import com.futureai.homepage.notice.NoticeResponses.AdminNoticeSummary;
import com.futureai.homepage.notice.NoticeResponses.PublicNotice;
import com.futureai.homepage.notice.NoticeResponses.PublicNoticeSummary;
import java.time.Clock;
import java.time.Instant;
import java.util.ArrayList;
import java.util.LinkedHashSet;
import java.util.List;
import java.util.Locale;
import java.util.Set;
import org.springframework.data.domain.Sort;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class NoticeService {

    static final String MEDIA_OWNER = "NOTICE";
    private static final int MAX_TITLE = 200;
    /** 정화 후 본문 최대 길이. 이미지는 주소만 들어가므로 충분하다. */
    private static final int MAX_BODY = 200_000;

    private final NoticeRepository repository;
    private final NoticeHtmlSanitizer sanitizer;
    private final MediaUsageService mediaUsageService;
    private final AuditLogService auditLogService;
    private final Clock clock;

    public NoticeService(NoticeRepository repository, NoticeHtmlSanitizer sanitizer,
                         MediaUsageService mediaUsageService, AuditLogService auditLogService, Clock clock) {
        this.repository = repository;
        this.sanitizer = sanitizer;
        this.mediaUsageService = mediaUsageService;
        this.auditLogService = auditLogService;
        this.clock = clock;
    }

    // ---------- 관리자 ----------

    @Transactional(readOnly = true)
    public PageResponse<AdminNoticeSummary> adminList(String q, int page, int size) {
        return PageResponse.of(repository.searchAll(likeKeyword(q), PageRequests.of(page, size, Sort.unsorted())),
                AdminNoticeSummary::from);
    }

    @Transactional(readOnly = true)
    public AdminNotice adminGet(Long id) {
        return AdminNotice.from(get(id));
    }

    @Transactional
    public AdminNotice create(NoticeForm form) {
        Notice notice = new Notice(Instant.now(clock));
        apply(notice, form);
        repository.saveAndFlush(notice);
        recordImages(notice);
        auditLogService.record(AuditAction.CREATE, MEDIA_OWNER, notice.getId());
        return AdminNotice.from(repository.findById(notice.getId()).orElseThrow());
    }

    @Transactional
    public AdminNotice update(Long id, NoticeForm form) {
        Notice notice = get(id);
        apply(notice, form);
        repository.flush();
        recordImages(notice);
        auditLogService.record(AuditAction.UPDATE, MEDIA_OWNER, id);
        return AdminNotice.from(notice);
    }

    @Transactional
    public void delete(Long id) {
        Notice notice = get(id);
        mediaUsageService.clear(MEDIA_OWNER, id);
        repository.delete(notice);
        auditLogService.record(AuditAction.DELETE, MEDIA_OWNER, id);
    }

    // ---------- 공개 ----------

    @Transactional(readOnly = true)
    public PageResponse<PublicNoticeSummary> publicList(String q, int page, int size) {
        return PageResponse.of(repository.searchPublic(likeKeyword(q), Instant.now(clock),
                PageRequests.of(page, size, Sort.unsorted())), PublicNoticeSummary::from);
    }

    /** 공개 상세. 조회수를 1 올린다. prev는 목록에서 아래(오래된) 글, next는 위(최신) 글. */
    @Transactional
    public PublicNotice publicGet(Long id) {
        Instant now = Instant.now(clock);
        List<Long> ids = repository.findPublicIdsInOrder(now);
        int index = ids.indexOf(id);
        if (index < 0) {
            throw ApiException.notFound("공지를 찾을 수 없습니다.");
        }
        repository.incrementViewCount(id);
        Notice notice = get(id);
        PublicNoticeSummary prev = index + 1 < ids.size() ? summary(ids.get(index + 1)) : null;
        PublicNoticeSummary next = index > 0 ? summary(ids.get(index - 1)) : null;
        return PublicNotice.from(notice, prev, next);
    }

    // ---------- 내부 ----------

    private PublicNoticeSummary summary(Long id) {
        return repository.findById(id).map(PublicNoticeSummary::from).orElse(null);
    }

    private Notice get(Long id) {
        return repository.findById(id).orElseThrow(() -> ApiException.notFound("공지를 찾을 수 없습니다."));
    }

    private void apply(Notice notice, NoticeForm form) {
        List<FieldErrorItem> errors = new ArrayList<>();
        String titleKo = Texts.trimToEmpty(form.title().ko());
        String titleEn = Texts.blankToNull(form.title().en());
        if (titleKo.isEmpty()) {
            errors.add(new FieldErrorItem("title.ko", "제목을 입력해 주세요."));
        } else if (titleKo.length() > MAX_TITLE) {
            errors.add(new FieldErrorItem("title.ko", "제목은 200자 이하로 입력해 주세요."));
        }
        if (titleEn != null && titleEn.length() > MAX_TITLE) {
            errors.add(new FieldErrorItem("title.en", "제목은 200자 이하로 입력해 주세요."));
        }
        String bodyKo = sanitizer.sanitize(form.bodyHtml().ko());
        String bodyEn = sanitizer.sanitize(form.bodyHtml().en());
        if (!sanitizer.hasContent(bodyKo)) {
            errors.add(new FieldErrorItem("bodyHtml.ko", "본문을 입력해 주세요."));
        }
        if (bodyKo.length() > MAX_BODY || bodyEn.length() > MAX_BODY) {
            errors.add(new FieldErrorItem("bodyHtml", "본문이 너무 깁니다."));
        }
        if (!errors.isEmpty()) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "입력값을 확인해 주세요.").with("errors", errors);
        }
        String author = Texts.blankToNull(form.authorName());
        notice.update(titleKo, titleEn, bodyKo, sanitizer.hasContent(bodyEn) ? bodyEn : null,
                author == null ? "관리자" : author, Boolean.TRUE.equals(form.pinned()), form.published(),
                form.publishedAt() == null ? Instant.now(clock) : form.publishedAt(), Instant.now(clock));
    }

    private void recordImages(Notice notice) {
        Set<String> keys = new LinkedHashSet<>(sanitizer.uploadKeys(notice.getBodyHtmlKo()));
        keys.addAll(sanitizer.uploadKeys(notice.getBodyHtmlEn()));
        mediaUsageService.replace(MEDIA_OWNER, notice.getId(), mediaUsageService.findIdsByStorageKeys(keys));
    }

    /** LIKE 검색어: 소문자, 특수문자(%, _, \) 이스케이프, 최대 100자. */
    static String likeKeyword(String q) {
        String value = Texts.trimToEmpty(q).toLowerCase(Locale.ROOT);
        if (value.length() > 100) {
            value = value.substring(0, 100);
        }
        return value.replace("\\", "\\\\").replace("%", "\\%").replace("_", "\\_");
    }
}
