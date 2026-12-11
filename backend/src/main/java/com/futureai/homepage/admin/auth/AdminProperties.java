package com.futureai.homepage.admin.auth;

import java.time.Duration;
import org.springframework.boot.context.properties.ConfigurationProperties;

/** app.admin.* 설정. 최초 계정 정보와 로그인 잠금 정책. */
@ConfigurationProperties("app.admin")
public record AdminProperties(
        String initialUsername,
        String initialPassword,
        int maxFailedLogins,
        Duration lockDuration) {

    public AdminProperties {
        if (maxFailedLogins <= 0) {
            maxFailedLogins = 5;
        }
        if (lockDuration == null || lockDuration.isNegative() || lockDuration.isZero()) {
            lockDuration = Duration.ofMinutes(15);
        }
    }
}
