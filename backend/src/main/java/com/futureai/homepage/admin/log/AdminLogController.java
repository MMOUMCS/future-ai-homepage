package com.futureai.homepage.admin.log;

import com.futureai.homepage.admin.account.AdminLoginHistory;
import com.futureai.homepage.admin.account.AdminLoginHistoryRepository;
import com.futureai.homepage.admin.audit.AuditLog;
import com.futureai.homepage.admin.audit.AuditLogRepository;
import com.futureai.homepage.common.api.PageRequests;
import com.futureai.homepage.common.api.PageResponse;
import java.time.Instant;
import org.springframework.data.domain.Sort;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

/** 로그인 기록과 변경 이력 조회. */
@RestController
@RequestMapping("/api/admin")
@Transactional(readOnly = true)
public class AdminLogController {

    private static final Sort NEWEST_FIRST = Sort.by(Sort.Direction.DESC, "createdAt", "id");

    private final AdminLoginHistoryRepository loginHistoryRepository;
    private final AuditLogRepository auditLogRepository;

    public AdminLogController(AdminLoginHistoryRepository loginHistoryRepository,
                              AuditLogRepository auditLogRepository) {
        this.loginHistoryRepository = loginHistoryRepository;
        this.auditLogRepository = auditLogRepository;
    }

    @GetMapping("/login-history")
    public PageResponse<LoginHistoryItem> loginHistory(@RequestParam(defaultValue = "0") int page,
                                                       @RequestParam(defaultValue = "10") int size) {
        return PageResponse.of(loginHistoryRepository.findAll(PageRequests.of(page, size, NEWEST_FIRST)),
                LoginHistoryItem::from);
    }

    @GetMapping("/audit-logs")
    public PageResponse<AuditLogItem> auditLogs(@RequestParam(defaultValue = "0") int page,
                                                @RequestParam(defaultValue = "10") int size) {
        return PageResponse.of(auditLogRepository.findAll(PageRequests.of(page, size, NEWEST_FIRST)),
                AuditLogItem::from);
    }

    public record LoginHistoryItem(Long id, String username, boolean success, String ip, String userAgent,
                                   Instant createdAt) {
        static LoginHistoryItem from(AdminLoginHistory h) {
            return new LoginHistoryItem(h.getId(), h.getUsername(), h.isSuccess(), h.getIp(), h.getUserAgent(),
                    h.getCreatedAt());
        }
    }

    public record AuditLogItem(Long id, String action, String targetType, String targetId, String ip,
                               Instant createdAt) {
        static AuditLogItem from(AuditLog log) {
            return new AuditLogItem(log.getId(), log.getAction().name(), log.getTargetType(), log.getTargetId(),
                    log.getIp(), log.getCreatedAt());
        }
    }
}
