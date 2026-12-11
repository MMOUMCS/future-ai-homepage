package com.futureai.homepage.solution;

import java.util.List;
import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;

public interface SolutionRepository extends JpaRepository<Solution, Long> {

    @Query("SELECT s FROM Solution s LEFT JOIN FETCH s.image ORDER BY s.sortOrder, s.id")
    List<Solution> findAllOrdered();

    @Query("SELECT s FROM Solution s LEFT JOIN FETCH s.image WHERE s.visible = true ORDER BY s.sortOrder, s.id")
    List<Solution> findVisible();

    @Query("SELECT s FROM Solution s LEFT JOIN FETCH s.image WHERE s.slug = :slug AND s.visible = true")
    Optional<Solution> findVisibleBySlug(String slug);

    boolean existsBySlugAndIdNot(String slug, Long id);

    boolean existsBySlug(String slug);

    @Query("SELECT COALESCE(MAX(s.sortOrder), 0) FROM Solution s")
    int maxSortOrder();
}
