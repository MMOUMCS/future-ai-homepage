package com.futureai.homepage.inquiry;

import static com.futureai.homepage.AdminSessionSupport.loggedIn;
import static com.futureai.homepage.AdminSessionSupport.withCsrf;
import static org.assertj.core.api.Assertions.assertThat;
import static org.awaitility.Awaitility.await;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.delete;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.patch;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import com.futureai.homepage.IntegrationTestSupport;
import com.futureai.homepage.TestMailConfig.CapturingMailSender;
import jakarta.mail.internet.MimeMessage;
import java.time.Duration;
import java.time.Instant;
import java.time.temporal.ChronoUnit;
import java.util.concurrent.atomic.AtomicInteger;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.MediaType;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.mock.web.MockHttpSession;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.ResultActions;

class InquiryApiTests extends IntegrationTestSupport {

    private static final AtomicInteger IP = new AtomicInteger(1);

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private JdbcTemplate jdbc;

    @Autowired
    private CapturingMailSender mailSender;

    @Autowired
    private InquiryService inquiryService;

    private MockHttpSession session;
    private String ip;

    @BeforeEach
    void setUp() throws Exception {
        jdbc.update("DELETE FROM inquiry");
        jdbc.update("UPDATE site_setting SET inquiry_notify_email = 'sales@test.local'");
        mailSender.reset(false);
        session = loggedIn(mockMvc);
        ip = "10.0.0." + IP.getAndIncrement();
    }

    @Test
    void acceptsInquiryRecordsConsentAndSendsMail() throws Exception {
        submit(request("true", "")).andExpect(status().isAccepted());

        assertThat(jdbc.queryForMap("SELECT * FROM inquiry")).containsEntry("name", "홍길동")
                .containsEntry("privacy_consent", true)
                .containsEntry("privacy_policy_version", "2026-12-01")
                .containsEntry("client_ip", ip)
                .containsEntry("status", "NEW");
        await().atMost(Duration.ofSeconds(5)).untilAsserted(() -> assertThat(
                jdbc.queryForObject("SELECT notify_status FROM inquiry", String.class)).isEqualTo("SENT"));

        MimeMessage mail = mailSender.sent().getFirst();
        assertThat(mail.getAllRecipients()[0].toString()).isEqualTo("sales@test.local");
        assertThat(mail.getReplyTo()[0].toString()).isEqualTo("hong@example.com");
        assertThat(mail.getSubject()).isEqualTo("[홈페이지 문의] 제품문의 - 홍길동");
        assertThat((String) mail.getContent()).contains("문의 내용입니다.").contains("FLUX");
    }

    @Test
    void mailFailureDoesNotFailSubmission() throws Exception {
        mailSender.reset(true);
        submit(request("true", "")).andExpect(status().isAccepted());
        await().atMost(Duration.ofSeconds(5)).untilAsserted(() -> assertThat(
                jdbc.queryForObject("SELECT notify_status FROM inquiry", String.class)).isEqualTo("FAILED"));
    }

    @Test
    void skipsMailWhenNoNotifyAddress() throws Exception {
        jdbc.update("UPDATE site_setting SET inquiry_notify_email = NULL");
        submit(request("true", "")).andExpect(status().isAccepted());
        await().atMost(Duration.ofSeconds(5)).untilAsserted(() -> assertThat(
                jdbc.queryForObject("SELECT notify_status FROM inquiry", String.class)).isEqualTo("SKIPPED"));
        assertThat(mailSender.sent()).isEmpty();
    }

    @Test
    void rejectsWithoutConsent() throws Exception {
        submit(request("false", "")).andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.errors[0].field").value("privacyConsent"));
        submit(request("null", "")).andExpect(status().isBadRequest());
        assertThat(count()).isZero();
    }

    @Test
    void honeypotIsSilentlyDropped() throws Exception {
        submit(request("true", "http://spam.example")).andExpect(status().isAccepted());
        assertThat(count()).isZero();
    }

    @Test
    void limitsFivePerTenMinutesPerIp() throws Exception {
        for (int i = 0; i < 5; i++) {
            submit(request("true", "")).andExpect(status().isAccepted());
        }
        submit(request("true", "")).andExpect(status().isTooManyRequests());
        assertThat(count()).isEqualTo(5);
    }

    @Test
    void adminCanFilterUpdateAndDelete() throws Exception {
        submit(request("true", "")).andExpect(status().isAccepted());
        long id = jdbc.queryForObject("SELECT id FROM inquiry", Long.class);

        mockMvc.perform(get("/api/admin/inquiries").session(session).param("q", "HONG").param("status", "NEW"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.totalElements").value(1))
                .andExpect(jsonPath("$.items[0].email").value("hong@example.com"))
                .andExpect(jsonPath("$.items[0].purgeAt").exists());
        mockMvc.perform(get("/api/admin/inquiries").session(session).param("status", "DONE"))
                .andExpect(jsonPath("$.totalElements").value(0));
        mockMvc.perform(get("/api/admin/inquiries/summary").session(session))
                .andExpect(jsonPath("$.newCount").value(1));

        mockMvc.perform(withCsrf(mockMvc, session, patch("/api/admin/inquiries/" + id))
                        .contentType(MediaType.APPLICATION_JSON).content("{\"status\":\"DONE\",\"adminMemo\":\"회신 완료\"}"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.status").value("DONE"))
                .andExpect(jsonPath("$.adminMemo").value("회신 완료"));
        // 메모만 보내면 상태는 그대로
        mockMvc.perform(withCsrf(mockMvc, session, patch("/api/admin/inquiries/" + id))
                        .contentType(MediaType.APPLICATION_JSON).content("{\"adminMemo\":\"\"}"))
                .andExpect(jsonPath("$.status").value("DONE"))
                .andExpect(jsonPath("$.adminMemo").doesNotExist());

        mockMvc.perform(withCsrf(mockMvc, session, delete("/api/admin/inquiries/" + id)))
                .andExpect(status().isNoContent());
        assertThat(count()).isZero();
    }

    @Test
    void adminApiRequiresLogin() throws Exception {
        mockMvc.perform(get("/api/admin/inquiries")).andExpect(status().isUnauthorized());
    }

    @Test
    void purgesInquiriesOlderThanThreeYears() {
        Instant now = Instant.now();
        insertAt(now.atOffset(java.time.ZoneOffset.UTC).minusYears(3).minusDays(1).toInstant());
        insertAt(now.atOffset(java.time.ZoneOffset.UTC).minusYears(3).plusDays(1).toInstant());
        insertAt(now.minus(1, ChronoUnit.DAYS));

        assertThat(inquiryService.purgeExpired()).isEqualTo(1);
        assertThat(count()).isEqualTo(2);
    }

    private void insertAt(Instant createdAt) {
        jdbc.update("""
                INSERT INTO inquiry (category, name, email, message, privacy_consent, privacy_consent_at,
                                     privacy_policy_version, client_ip, created_at, updated_at)
                VALUES ('PRODUCT', 'a', 'a@b.c', 'm', true, ?, 'v', '1.1.1.1', ?, ?)
                """, java.sql.Timestamp.from(createdAt), java.sql.Timestamp.from(createdAt),
                java.sql.Timestamp.from(createdAt));
    }

    private int count() {
        return jdbc.queryForObject("SELECT count(*) FROM inquiry", Integer.class);
    }

    private ResultActions submit(String json) throws Exception {
        return mockMvc.perform(post("/api/public/inquiries").contentType(MediaType.APPLICATION_JSON).content(json)
                .with(request -> {
                    request.setRemoteAddr(ip);
                    return request;
                }));
    }

    private static String request(String consent, String website) {
        return """
                {"category":"PRODUCT","productInterest":"flux","name":"홍길동","organization":"테스트기관",
                 "email":"hong@example.com","phone":"010-0000-0000","message":"문의 내용입니다.",
                 "privacyConsent":%s,"lang":"ko","website":"%s"}
                """.formatted(consent, website);
    }
}
