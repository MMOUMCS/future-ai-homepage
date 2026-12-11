package com.futureai.homepage.cases;

import java.util.List;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

public interface ProjectCaseRepository extends JpaRepository<ProjectCase, Long> {

    /** 관리자 목록. category ''·year 0·q '' 이면 조건 없음. q는 Texts.likeKeyword 값. */
    @Query("""
            SELECT c FROM ProjectCase c
            WHERE (:category = '' OR c.categoryCode = :category)
              AND (:year = 0 OR c.year = :year)
              AND (:q = '' OR lower(c.titleKo) LIKE concat('%', :q, '%') ESCAPE '\\'
                   OR lower(c.clientKo) LIKE concat('%', :q, '%') ESCAPE '\\')
            ORDER BY c.year DESC, c.sortOrder, c.id DESC
            """)
    Page<ProjectCase> search(@Param("category") String category, @Param("year") int year, @Param("q") String q,
                             Pageable pageable);

    /** 공개 목록 (최신 연도순). category '' 이면 전체, majorOnly면 주요 프로젝트만. */
    @Query("""
            SELECT c FROM ProjectCase c LEFT JOIN FETCH c.image
            WHERE c.visible = true AND (:category = '' OR c.categoryCode = :category)
              AND (:majorOnly = false OR c.major = true)
            ORDER BY c.year DESC, c.sortOrder, c.id DESC
            """)
    List<ProjectCase> findPublic(@Param("category") String category, @Param("majorOnly") boolean majorOnly);
}
