package com.futureai.homepage.admin.auth;

import com.futureai.homepage.admin.account.AdminAccount;
import java.time.Instant;

public record AdminMeResponse(String username, Instant lastLoginAt, String lastLoginIp, Instant passwordChangedAt) {

    static AdminMeResponse from(AdminAccount account) {
        return new AdminMeResponse(account.getUsername(), account.getLastLoginAt(), account.getLastLoginIp(),
                account.getPasswordChangedAt());
    }
}
