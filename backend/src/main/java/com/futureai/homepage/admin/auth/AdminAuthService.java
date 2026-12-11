package com.futureai.homepage.admin.auth;

import com.futureai.homepage.admin.account.AdminAccount;
import com.futureai.homepage.admin.account.AdminAccountRepository;
import com.futureai.homepage.admin.account.AdminLoginHistory;
import com.futureai.homepage.admin.account.AdminLoginHistoryRepository;
import com.futureai.homepage.admin.audit.AuditAction;
import com.futureai.homepage.admin.audit.AuditLogService;
import com.futureai.homepage.common.error.ApiException;
import java.time.Clock;
import java.time.Instant;
import java.util.Optional;
import org.springframework.http.HttpStatus;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

/** 로그인 검증, 잠금 정책, 비밀번호 변경. */
@Service
public class AdminAuthService {

    /** 없는 아이디로 시도해도 응답 시간이 비슷하도록 비교에 쓰는 값. */
    private static final String DUMMY_PASSWORD = "dummy-password-for-timing";

    private final AdminAccountRepository accountRepository;
    private final AdminLoginHistoryRepository historyRepository;
    private final AuditLogService auditLogService;
    private final PasswordEncoder passwordEncoder;
    private final AdminProperties properties;
    private final Clock clock;
    private final String dummyHash;

    public AdminAuthService(AdminAccountRepository accountRepository, AdminLoginHistoryRepository historyRepository,
                            AuditLogService auditLogService, PasswordEncoder passwordEncoder,
                            AdminProperties properties, Clock clock) {
        this.accountRepository = accountRepository;
        this.historyRepository = historyRepository;
        this.auditLogService = auditLogService;
        this.passwordEncoder = passwordEncoder;
        this.properties = properties;
        this.clock = clock;
        this.dummyHash = passwordEncoder.encode(DUMMY_PASSWORD);
    }

    /**
     * 아이디·비밀번호를 확인한다. 실패해도 실패 횟수와 기록은 저장되어야 하므로 예외 대신 결과를 돌려준다.
     */
    @Transactional
    public LoginResult login(String username, String password, String ip, String userAgent) {
        Instant now = Instant.now(clock);
        Optional<AdminAccount> found = accountRepository.findByUsername(username);
        if (found.isEmpty()) {
            passwordEncoder.matches(password, dummyHash);
            historyRepository.save(new AdminLoginHistory(username, false, ip, userAgent, now));
            return LoginResult.failed();
        }

        AdminAccount account = found.get();
        if (account.isLocked(now)) {
            historyRepository.save(new AdminLoginHistory(username, false, ip, userAgent, now));
            return LoginResult.locked(account.getLockedUntil());
        }

        if (!passwordEncoder.matches(password, account.getPasswordHash())) {
            account.recordFailedLogin(properties.maxFailedLogins(), properties.lockDuration(), now);
            historyRepository.save(new AdminLoginHistory(username, false, ip, userAgent, now));
            return account.isLocked(now) ? LoginResult.locked(account.getLockedUntil()) : LoginResult.failed();
        }

        account.recordSuccessfulLogin(ip, now);
        historyRepository.save(new AdminLoginHistory(username, true, ip, userAgent, now));
        auditLogService.record(AuditAction.LOGIN, "ADMIN_ACCOUNT", account.getId());
        return LoginResult.success(account);
    }

    @Transactional(readOnly = true)
    public AdminAccount getAccount(String username) {
        return accountRepository.findByUsername(username)
                .orElseThrow(() -> new ApiException(HttpStatus.UNAUTHORIZED, "로그인이 필요합니다."));
    }

    @Transactional
    public AdminAccount changePassword(String username, String currentPassword, String newPassword) {
        AdminAccount account = getAccount(username);
        if (!passwordEncoder.matches(currentPassword, account.getPasswordHash())) {
            throw ApiException.badRequest("현재 비밀번호가 맞지 않습니다.");
        }
        PasswordPolicy.violation(newPassword).ifPresent(message -> {
            throw ApiException.badRequest(message);
        });
        if (passwordEncoder.matches(newPassword, account.getPasswordHash())) {
            throw ApiException.badRequest("새 비밀번호가 현재 비밀번호와 같습니다.");
        }
        account.changePassword(passwordEncoder.encode(newPassword), Instant.now(clock));
        auditLogService.record(AuditAction.PASSWORD_CHANGE, "ADMIN_ACCOUNT", account.getId());
        return account;
    }

    public record LoginResult(Status status, AdminAccount account, Instant lockedUntil) {

        public enum Status { SUCCESS, FAILED, LOCKED }

        static LoginResult success(AdminAccount account) {
            return new LoginResult(Status.SUCCESS, account, null);
        }

        static LoginResult failed() {
            return new LoginResult(Status.FAILED, null, null);
        }

        static LoginResult locked(Instant lockedUntil) {
            return new LoginResult(Status.LOCKED, null, lockedUntil);
        }
    }
}
