package com.futureai.homepage.inquiry;

import com.futureai.homepage.admin.audit.AuditAction;
import com.futureai.homepage.admin.audit.AuditLogService;
import com.futureai.homepage.common.api.PageRequests;
import com.futureai.homepage.common.api.PageResponse;
import com.futureai.homepage.common.error.ApiException;
import com.futureai.homepage.common.text.Texts;
import com.futureai.homepage.inquiry.InquiryResponses.AdminInquiry;
import com.futureai.homepage.inquiry.InquiryResponses.InquirySummary;
import jakarta.persistence.criteria.Predicate;
import java.time.Clock;
import java.time.Instant;
import java.time.LocalDate;
import java.time.ZoneId;
import java.time.ZoneOffset;
import java.util.ArrayList;
import java.util.List;
import java.util.Locale;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.context.ApplicationEventPublisher;
import org.springframework.data.domain.Sort;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.http.HttpStatus;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class InquiryService {

    /** 보관 기간 (docs/decisions/0003 7절) */
    public static final int RETENTION_YEARS = 3;
    private static final ZoneId SEOUL = ZoneId.of("Asia/Seoul");
    private static final String AUDIT_TYPE = "INQUIRY";
    private static final Logger log = LoggerFactory.getLogger(InquiryService.class);

    private final InquiryRepository repository;
    private final InquiryRateLimiter rateLimiter;
    private final InquiryProperties properties;
    private final ApplicationEventPublisher events;
    private final AuditLogService auditLogService;
    private final Clock clock;

    public InquiryService(InquiryRepository repository, InquiryRateLimiter rateLimiter, InquiryProperties properties,
                          ApplicationEventPublisher events, AuditLogService auditLogService, Clock clock) {
        this.repository = repository;
        this.rateLimiter = rateLimiter;
        this.properties = properties;
        this.events = events;
        this.auditLogService = auditLogService;
        this.clock = clock;
    }

    /** 문의 접수. 숨김 칸(website)이 채워진 요청은 봇으로 보고 저장하지 않는다(응답은 같다). */
    @Transactional
    public void create(InquiryCreateRequest request, String clientIp) {
        if (Texts.blankToNull(request.website()) != null) {
            return;
        }
        if (!rateLimiter.tryAcquire(clientIp)) {
            throw new ApiException(HttpStatus.TOO_MANY_REQUESTS, "잠시 후 다시 시도해 주세요.");
        }
        Inquiry inquiry = repository.save(new Inquiry(request.category(), Texts.blankToNull(request.productInterest()),
                request.name().strip(), Texts.blankToNull(request.organization()), request.email().strip(),
                Texts.blankToNull(request.phone()), request.message().strip(), request.lang(),
                properties.privacyPolicyVersion(), clientIp, Instant.now(clock)));
        events.publishEvent(new InquiryCreatedEvent(inquiry.getId()));
    }

    @Transactional(readOnly = true)
    public PageResponse<AdminInquiry> list(Inquiry.Status status, Inquiry.Category category, String q,
                                           LocalDate from, LocalDate to, int page, int size) {
        Specification<Inquiry> spec = (root, query, cb) -> {
            List<Predicate> where = new ArrayList<>();
            if (status != null) {
                where.add(cb.equal(root.get("status"), status));
            }
            if (category != null) {
                where.add(cb.equal(root.get("category"), category));
            }
            String keyword = Texts.trimToEmpty(q).toLowerCase(Locale.ROOT);
            if (!keyword.isEmpty()) {
                String like = "%" + escapeLike(keyword.length() > 100 ? keyword.substring(0, 100) : keyword) + "%";
                where.add(cb.or(
                        cb.like(cb.lower(root.get("name")), like, '\\'),
                        cb.like(cb.lower(cb.coalesce(root.get("organization"), "")), like, '\\'),
                        cb.like(cb.lower(root.get("email")), like, '\\')));
            }
            if (from != null) {
                where.add(cb.greaterThanOrEqualTo(root.get("createdAt"), from.atStartOfDay(SEOUL).toInstant()));
            }
            if (to != null) {
                where.add(cb.lessThan(root.get("createdAt"), to.plusDays(1).atStartOfDay(SEOUL).toInstant()));
            }
            return cb.and(where.toArray(Predicate[]::new));
        };
        return PageResponse.of(repository.findAll(spec,
                PageRequests.of(page, size, Sort.by(Sort.Direction.DESC, "createdAt", "id"))), AdminInquiry::from);
    }

    @Transactional(readOnly = true)
    public AdminInquiry get(Long id) {
        return AdminInquiry.from(load(id));
    }

    @Transactional(readOnly = true)
    public InquirySummary summary() {
        return new InquirySummary(repository.countByStatus(Inquiry.Status.NEW),
                repository.countByNotifyStatus(Inquiry.NotifyStatus.FAILED));
    }

    @Transactional
    public AdminInquiry patch(Long id, InquiryPatchRequest request) {
        Inquiry inquiry = load(id);
        Inquiry.Status status = request.status() == null ? inquiry.getStatus() : request.status();
        String memo = request.adminMemo() == null ? inquiry.getAdminMemo() : Texts.blankToNull(request.adminMemo());
        inquiry.changeHandling(status, memo, Instant.now(clock));
        auditLogService.record(AuditAction.UPDATE, AUDIT_TYPE, id);
        return AdminInquiry.from(inquiry);
    }

    /** 즉시 파기 (정보주체 삭제 요청 등). */
    @Transactional
    public void delete(Long id) {
        repository.delete(load(id));
        auditLogService.record(AuditAction.DELETE, AUDIT_TYPE, id);
    }

    /** 매일 새벽 3시 30분(한국 시간)에 보관 기간(접수 후 3년)이 지난 문의를 지운다. */
    @Scheduled(cron = "0 30 3 * * *", zone = "Asia/Seoul")
    @Transactional
    public int purgeExpired() {
        Instant cutoff = Instant.now(clock).atOffset(ZoneOffset.UTC).minusYears(RETENTION_YEARS).toInstant();
        int deleted = repository.deleteCreatedBefore(cutoff);
        if (deleted > 0) {
            log.info("Purged {} inquiries older than {} years", deleted, RETENTION_YEARS);
        }
        return deleted;
    }

    private Inquiry load(Long id) {
        return repository.findById(id).orElseThrow(() -> ApiException.notFound("문의를 찾을 수 없습니다."));
    }

    private static String escapeLike(String value) {
        return value.replace("\\", "\\\\").replace("%", "\\%").replace("_", "\\_");
    }
}
