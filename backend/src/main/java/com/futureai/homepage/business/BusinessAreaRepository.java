package com.futureai.homepage.business;

import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;

public interface BusinessAreaRepository extends JpaRepository<BusinessArea, Long> {

    @Query("SELECT b FROM BusinessArea b LEFT JOIN FETCH b.bannerImage LEFT JOIN FETCH b.heroImage ORDER BY b.sortOrder, b.id")
    List<BusinessArea> findAllOrdered();

    @Query("SELECT b FROM BusinessArea b LEFT JOIN FETCH b.bannerImage LEFT JOIN FETCH b.heroImage WHERE b.visible = true ORDER BY b.sortOrder, b.id")
    List<BusinessArea> findVisible();

    boolean existsBySlug(String slug);

    boolean existsBySlugAndIdNot(String slug, Long id);

    @Query("SELECT COALESCE(MAX(b.sortOrder), 0) FROM BusinessArea b")
    int maxSortOrder();
}
