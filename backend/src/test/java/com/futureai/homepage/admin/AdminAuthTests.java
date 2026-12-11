package com.futureai.homepage.admin;

import static com.futureai.homepage.AdminSessionSupport.csrfToken;
import static com.futureai.homepage.AdminSessionSupport.login;
import static com.futureai.homepage.AdminSessionSupport.loggedIn;
import static com.futureai.homepage.AdminSessionSupport.withCsrf;
import static org.assertj.core.api.Assertions.assertThat;
import static org.hamcrest.Matchers.notNullValue;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.content;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import com.futureai.homepage.IntegrationTestSupport;
import java.sql.Timestamp;
import java.time.Instant;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.MediaType;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.mock.web.MockHttpSession;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.test.web.servlet.MockMvc;

class AdminAuthTests extends IntegrationTestSupport {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private JdbcTemplate jdbc;

    @Autowired
    private PasswordEncoder passwordEncoder;

    /** 테스트끼리 영향이 없도록 계정을 처음 상태로 되돌린다. */
    @BeforeEach
    void resetAccount() {
        jdbc.update("""
                UPDATE admin_account SET password_hash = ?, failed_login_count = 0, locked_until = NULL,
                       password_changed_at = ? WHERE username = ?
                """, passwordEncoder.encode(ADMIN_PASSWORD), Timestamp.from(Instant.now()), ADMIN_USERNAME);
    }

    @Test
    void createsInitialAdminAccountFromSettings() {
        assertThat(jdbc.queryForObject("SELECT count(*) FROM admin_account WHERE username = ?", Integer.class,
                ADMIN_USERNAME)).isEqualTo(1);
    }

    @Test
    void loginStartsSessionAndMeReturnsAccount() throws Exception {
        MockHttpSession session = new MockHttpSession();
        login(mockMvc, session, ADMIN_USERNAME, ADMIN_PASSWORD)
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.username").value(ADMIN_USERNAME))
                .andExpect(jsonPath("$.lastLoginAt", notNullValue()));

        mockMvc.perform(get("/api/admin/auth/me").session(session))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.username").value(ADMIN_USERNAME));
    }

    @Test
    void adminApiWithoutLoginReturns401ProblemDetail() throws Exception {
        mockMvc.perform(get("/api/admin/auth/me"))
                .andExpect(status().isUnauthorized())
                .andExpect(content().contentTypeCompatibleWith(MediaType.APPLICATION_PROBLEM_JSON))
                .andExpect(jsonPath("$.status").value(401));
    }

    @Test
    void unknownPathIsDenied() throws Exception {
        mockMvc.perform(get("/api/unknown")).andExpect(status().isUnauthorized());
        mockMvc.perform(get("/api/admin/media").session(loggedIn(mockMvc))).andExpect(status().isOk());
    }

    @Test
    void stateChangingRequestWithoutCsrfIsRejected() throws Exception {
        mockMvc.perform(post("/api/admin/auth/login")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"username\":\"admin\",\"password\":\"x\"}"))
                .andExpect(status().isForbidden())
                .andExpect(jsonPath("$.status").value(403));
    }

    @Test
    void invalidInputReturnsFieldErrors() throws Exception {
        MockHttpSession session = new MockHttpSession();
        mockMvc.perform(post("/api/admin/auth/login").session(session)
                        .header("X-XSRF-TOKEN", csrfToken(mockMvc, session))
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"username\":\"\",\"password\":\"x\"}"))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.errors[0].field").value("username"));
    }

    @Test
    void wrongPasswordReturns401AndIsRecorded() throws Exception {
        login(mockMvc, new MockHttpSession(), ADMIN_USERNAME, "wrong-password-1!")
                .andExpect(status().isUnauthorized());

        assertThat(jdbc.queryForObject("SELECT failed_login_count FROM admin_account WHERE username = ?",
                Integer.class, ADMIN_USERNAME)).isEqualTo(1);
        assertThat(jdbc.queryForObject("""
                SELECT success FROM admin_login_history WHERE username = ? ORDER BY id DESC LIMIT 1
                """, Boolean.class, ADMIN_USERNAME)).isFalse();
    }

    @Test
    void unknownUsernameReturnsSameError() throws Exception {
        login(mockMvc, new MockHttpSession(), "nobody", "whatever-1!")
                .andExpect(status().isUnauthorized())
                .andExpect(jsonPath("$.detail").value("아이디 또는 비밀번호가 맞지 않습니다."));
    }

    @Test
    void fiveFailuresLockAccountEvenForCorrectPassword() throws Exception {
        for (int i = 0; i < 4; i++) {
            login(mockMvc, new MockHttpSession(), ADMIN_USERNAME, "wrong-password-1!")
                    .andExpect(status().isUnauthorized());
        }
        login(mockMvc, new MockHttpSession(), ADMIN_USERNAME, "wrong-password-1!")
                .andExpect(status().isLocked())
                .andExpect(jsonPath("$.lockedUntil", notNullValue()));

        login(mockMvc, new MockHttpSession(), ADMIN_USERNAME, ADMIN_PASSWORD)
                .andExpect(status().isLocked());
    }

    @Test
    void logoutEndsSession() throws Exception {
        MockHttpSession session = loggedIn(mockMvc);
        mockMvc.perform(withCsrf(mockMvc, session, post("/api/admin/auth/logout")))
                .andExpect(status().isNoContent());

        mockMvc.perform(get("/api/admin/auth/me").session(session)).andExpect(status().isUnauthorized());
    }

    @Test
    void passwordChangeEnforcesPolicy() throws Exception {
        MockHttpSession session = loggedIn(mockMvc);
        mockMvc.perform(withCsrf(mockMvc, session, put("/api/admin/auth/password"))
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"currentPassword\":\"%s\",\"newPassword\":\"short1!\"}".formatted(ADMIN_PASSWORD)))
                .andExpect(status().isBadRequest());

        mockMvc.perform(withCsrf(mockMvc, session, put("/api/admin/auth/password"))
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"currentPassword\":\"wrong-current-1!\",\"newPassword\":\"New-Password-2026!\"}"))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.detail").value("현재 비밀번호가 맞지 않습니다."));
    }

    @Test
    void passwordChangeKeepsCurrentSessionAndLogsOutOthers() throws Exception {
        MockHttpSession current = loggedIn(mockMvc);
        MockHttpSession other = loggedIn(mockMvc);

        mockMvc.perform(withCsrf(mockMvc, current, put("/api/admin/auth/password"))
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"currentPassword\":\"%s\",\"newPassword\":\"New-Password-2026!\"}"
                                .formatted(ADMIN_PASSWORD)))
                .andExpect(status().isNoContent());

        mockMvc.perform(get("/api/admin/auth/me").session(current)).andExpect(status().isOk());
        mockMvc.perform(get("/api/admin/auth/me").session(other)).andExpect(status().isUnauthorized());
        login(mockMvc, new MockHttpSession(), ADMIN_USERNAME, "New-Password-2026!").andExpect(status().isOk());
    }

    @Test
    void loginHistoryAndAuditLogsAreListed() throws Exception {
        MockHttpSession session = loggedIn(mockMvc);
        mockMvc.perform(get("/api/admin/login-history").session(session))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.items[0].success").value(true))
                .andExpect(jsonPath("$.totalElements", notNullValue()));
        mockMvc.perform(get("/api/admin/audit-logs").session(session))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.items[0].action").value("LOGIN"));
    }
}
