package com.futureai.homepage.media;

import static org.assertj.core.api.Assertions.assertThat;

import com.futureai.homepage.IntegrationTestSupport;
import java.util.List;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.jdbc.core.JdbcTemplate;

/**
 * media_file을 참조하는 FK 컬럼이 MediaFileRepository.findIdsInUse 쿼리에 모두 들어 있는지 확인한다.
 * 새 마이그레이션에서 이미지 FK를 추가하면 이 테스트가 실패하므로, 쿼리와 아래 목록을 함께 고친다.
 */
class MediaUsageQueryCoverageTests extends IntegrationTestSupport {

    @Autowired
    private JdbcTemplate jdbc;

    @Test
    void inUseQueryCoversEveryForeignKeyToMediaFile() {
        List<String> columns = jdbc.queryForList("""
                SELECT c.conrelid::regclass || '.' || a.attname
                FROM pg_constraint c
                JOIN pg_attribute a ON a.attrelid = c.conrelid AND a.attnum = ANY (c.conkey)
                WHERE c.contype = 'f' AND c.confrelid = 'media_file'::regclass
                """, String.class);

        assertThat(columns).containsExactlyInAnyOrder(
                "media_usage.media_id",
                "company_history.image_id",
                "partner.logo_image_id",
                "solution.image_id",
                "business_area.banner_image_id",
                "business_area.hero_image_id",
                "project_case.image_id",
                "popup.image_id",
                "popup.image_en_id",
                "seo_page.og_image_id",
                "home_case.image_id");
    }
}
