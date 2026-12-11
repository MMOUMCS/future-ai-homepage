package com.futureai.homepage.admin.audit;

import com.futureai.homepage.common.web.ClientIp;
import java.time.Clock;
import java.time.Instant;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

/** 관리자 변경 이력을 남긴다. 호출한 쪽의 트랜잭션에 함께 묶인다. */
@Service
public class AuditLogService {

    private final AuditLogRepository repository;
    private final Clock clock;

    public AuditLogService(AuditLogRepository repository, Clock clock) {
        this.repository = repository;
        this.clock = clock;
    }

    @Transactional
    public void record(AuditAction action, String targetType, Object targetId) {
        repository.save(new AuditLog(action, targetType, targetId == null ? null : String.valueOf(targetId),
                ClientIp.current(), Instant.now(clock)));
    }
}
