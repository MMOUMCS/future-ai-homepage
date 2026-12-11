package com.futureai.homepage;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

import java.util.List;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.transaction.annotation.Transactional;

/** V2 콘텐츠 스키마의 테이블, 초기 데이터, 핵심 제약조건을 검증한다. 각 테스트는 끝나면 롤백된다. */
@Transactional
class ContentSchemaTests extends IntegrationTestSupport {

    @Autowired
    private JdbcTemplate jdbc;

    @Test
    void createsAllContentTables() {
        List<String> tables = jdbc.queryForList(
                "SELECT table_name FROM information_schema.tables WHERE table_schema = 'public'", String.class);

        assertThat(tables).contains(
                "admin_account", "admin_login_history", "admin_audit_log", "site_setting",
                "media_file", "media_usage", "page_section", "company_history", "partner",
                "solution", "business_area", "business_area_solution",
                "project_case_category", "project_case", "project_case_solution",
                "notice", "popup", "inquiry", "seo_page");
    }

    @Test
    void seedsReferenceData() {
        assertThat(jdbc.queryForObject("SELECT count(*) FROM site_setting", Integer.class)).isEqualTo(1);
        assertThat(jdbc.queryForList("SELECT code FROM project_case_category ORDER BY sort_order", String.class))
                .containsExactly("si", "genai", "aidata", "ax");
        assertThat(jdbc.queryForList("SELECT page_key FROM seo_page", String.class))
                .contains("default", "home", "notice");
    }

    @Test
    void siteSettingAllowsOnlyOneRow() {
        assertThatThrownBy(() -> jdbc.update("INSERT INTO site_setting (id) VALUES (2)"))
                .isInstanceOf(DataIntegrityViolationException.class);
    }

    private static final String INSERT_INQUIRY = """
            INSERT INTO inquiry (category, name, email, message, privacy_consent, privacy_consent_at,
                                 privacy_policy_version, client_ip)
            VALUES ('PRODUCT', '홍길동', 'a@example.com', '문의', ?, now(), '2026-12', '127.0.0.1')
            """;

    @Test
    void inquiryWithoutPrivacyConsentIsRejected() {
        assertThatThrownBy(() -> jdbc.update(INSERT_INQUIRY, false))
                .isInstanceOf(DataIntegrityViolationException.class);
    }

    @Test
    void inquiryWithPrivacyConsentIsStored() {
        assertThat(jdbc.update(INSERT_INQUIRY, true)).isEqualTo(1);
    }

    @Test
    void mediaInUseCannotBeDeleted() {
        Long mediaId = insertMedia("2026/12/in-use.webp");
        jdbc.update("INSERT INTO partner (name_ko, logo_image_id) VALUES ('사법기관', ?)", mediaId);

        assertThatThrownBy(() -> jdbc.update("DELETE FROM media_file WHERE id = ?", mediaId))
                .isInstanceOf(DataIntegrityViolationException.class);
    }

    @Test
    void mediaReferencedFromContentCannotBeDeleted() {
        Long mediaId = insertMedia("2026/12/in-notice.webp");
        jdbc.update("INSERT INTO media_usage (media_id, owner_type, owner_id) VALUES (?, 'NOTICE', '1')", mediaId);

        assertThatThrownBy(() -> jdbc.update("DELETE FROM media_file WHERE id = ?", mediaId))
                .isInstanceOf(DataIntegrityViolationException.class);
    }

    @Test
    void mediaLargerThanTenMegabytesIsRejected() {
        assertThatThrownBy(() -> jdbc.update("""
                INSERT INTO media_file (storage_key, original_filename, content_type, size_bytes)
                VALUES ('2026/12/big.jpg', 'big.jpg', 'image/jpeg', 10485761)
                """)).isInstanceOf(DataIntegrityViolationException.class);
    }

    @Test
    void popupEndMustBeAfterStart() {
        Long mediaId = insertMedia("2026/12/popup.webp");

        assertThatThrownBy(() -> jdbc.update("""
                INSERT INTO popup (title, image_id, starts_at, ends_at)
                VALUES ('연휴 안내', ?, '2026-12-10T00:00:00Z', '2026-12-09T00:00:00Z')
                """, mediaId)).isInstanceOf(DataIntegrityViolationException.class);
    }

    private Long insertMedia(String storageKey) {
        return jdbc.queryForObject("""
                INSERT INTO media_file (storage_key, original_filename, content_type, size_bytes)
                VALUES (?, 'image.webp', 'image/webp', 1024) RETURNING id
                """, Long.class, storageKey);
    }
}
