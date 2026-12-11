package com.futureai.homepage.notice;

import java.time.Instant;
import java.util.List;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

public interface NoticeRepository extends JpaRepository<Notice, Long> {

    /** 관리자 목록. q는 소문자로 바꾼 검색어이며 빈 문자열이면 전체. */
    @Query("""
            SELECT n FROM Notice n
            WHERE :q = '' OR lower(n.titleKo) LIKE concat('%', :q, '%') ESCAPE '\\' OR lower(coalesce(n.titleEn, '')) LIKE concat('%', :q, '%') ESCAPE '\\'
            ORDER BY n.pinned DESC, n.publishedAt DESC, n.id DESC
            """)
    Page<Notice> searchAll(@Param("q") String q, Pageable pageable);

    /** 공개 목록: 공개 상태이고 게시 시각이 지난 글. */
    @Query("""
            SELECT n FROM Notice n
            WHERE n.published = true AND n.publishedAt <= :now
              AND (:q = '' OR lower(n.titleKo) LIKE concat('%', :q, '%') ESCAPE '\\' OR lower(coalesce(n.titleEn, '')) LIKE concat('%', :q, '%') ESCAPE '\\')
            ORDER BY n.pinned DESC, n.publishedAt DESC, n.id DESC
            """)
    Page<Notice> searchPublic(@Param("q") String q, @Param("now") Instant now, Pageable pageable);

    /** 이전·다음 글 계산용 공개 글 id (목록과 같은 순서). */
    @Query("""
            SELECT n.id FROM Notice n
            WHERE n.published = true AND n.publishedAt <= :now
            ORDER BY n.pinned DESC, n.publishedAt DESC, n.id DESC
            """)
    List<Long> findPublicIdsInOrder(@Param("now") Instant now);

    @Modifying(clearAutomatically = true)
    @Query("UPDATE Notice n SET n.viewCount = n.viewCount + 1 WHERE n.id = :id")
    void incrementViewCount(@Param("id") Long id);
}
