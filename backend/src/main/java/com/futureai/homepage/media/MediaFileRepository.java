package com.futureai.homepage.media;

import java.util.Collection;
import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

public interface MediaFileRepository extends JpaRepository<MediaFile, Long> {

    /**
     * 주어진 이미지 중 어딘가에서 쓰고 있는 것의 id.
     * media_file을 참조하는 FK 컬럼을 새로 만들면 여기에도 추가해야 한다 (MediaUsageQueryCoverageTests가 검사).
     */
    @Query(nativeQuery = true, value = """
            SELECT m.id FROM media_file m
            WHERE m.id IN (:ids) AND (
                   EXISTS (SELECT 1 FROM media_usage t WHERE t.media_id = m.id)
                OR EXISTS (SELECT 1 FROM company_history t WHERE t.image_id = m.id)
                OR EXISTS (SELECT 1 FROM partner t WHERE t.logo_image_id = m.id)
                OR EXISTS (SELECT 1 FROM solution t WHERE t.image_id = m.id)
                OR EXISTS (SELECT 1 FROM business_area t WHERE t.banner_image_id = m.id OR t.hero_image_id = m.id)
                OR EXISTS (SELECT 1 FROM project_case t WHERE t.image_id = m.id)
                OR EXISTS (SELECT 1 FROM popup t WHERE t.image_id = m.id OR t.image_en_id = m.id)
                OR EXISTS (SELECT 1 FROM seo_page t WHERE t.og_image_id = m.id)
                OR EXISTS (SELECT 1 FROM home_case t WHERE t.image_id = m.id)
            )
            """)
    List<Long> findIdsInUse(@Param("ids") Collection<Long> ids);
}
