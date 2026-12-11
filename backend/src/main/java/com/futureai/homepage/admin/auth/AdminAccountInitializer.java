package com.futureai.homepage.admin.auth;

import com.futureai.homepage.admin.account.AdminAccount;
import com.futureai.homepage.admin.account.AdminAccountRepository;
import java.time.Clock;
import java.time.Instant;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.boot.ApplicationArguments;
import org.springframework.boot.ApplicationRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

/**
 * 관리자 계정이 하나도 없을 때 ADMIN_INITIAL_USERNAME / ADMIN_INITIAL_PASSWORD로 최초 계정을 만든다.
 * 계정이 이미 있으면 아무것도 하지 않는다 (환경 변수를 바꿔도 기존 비밀번호는 바뀌지 않음).
 */
@Component
public class AdminAccountInitializer implements ApplicationRunner {

    private static final Logger log = LoggerFactory.getLogger(AdminAccountInitializer.class);

    private final AdminAccountRepository repository;
    private final PasswordEncoder passwordEncoder;
    private final AdminProperties properties;
    private final Clock clock;

    public AdminAccountInitializer(AdminAccountRepository repository, PasswordEncoder passwordEncoder,
                                   AdminProperties properties, Clock clock) {
        this.repository = repository;
        this.passwordEncoder = passwordEncoder;
        this.properties = properties;
        this.clock = clock;
    }

    @Override
    @Transactional
    public void run(ApplicationArguments args) {
        if (repository.count() > 0) {
            return;
        }
        String username = properties.initialUsername();
        String password = properties.initialPassword();
        if (username == null || username.isBlank() || password == null || password.isBlank()) {
            log.warn("관리자 계정이 없습니다. ADMIN_INITIAL_USERNAME, ADMIN_INITIAL_PASSWORD를 설정하고 다시 시작하세요.");
            return;
        }
        PasswordPolicy.violation(password).ifPresent(message -> {
            throw new IllegalStateException("ADMIN_INITIAL_PASSWORD가 비밀번호 규칙에 맞지 않습니다: " + message);
        });
        repository.save(new AdminAccount(username.trim(), passwordEncoder.encode(password), Instant.now(clock)));
        log.info("최초 관리자 계정 '{}'을 만들었습니다. 첫 로그인 후 비밀번호를 바꾸세요.", username.trim());
    }
}
