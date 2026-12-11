package com.futureai.homepage.cases;

import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

public interface HomeCaseRepository extends JpaRepository<HomeCase, Long> {

    @Query("SELECT h FROM HomeCase h LEFT JOIN FETCH h.image WHERE h.kind = :kind ORDER BY h.sortOrder, h.id")
    List<HomeCase> findByKindOrdered(@Param("kind") HomeCase.Kind kind);

    @Query("SELECT h FROM HomeCase h LEFT JOIN FETCH h.image WHERE h.kind = :kind AND h.visible = true ORDER BY h.sortOrder, h.id")
    List<HomeCase> findVisible(@Param("kind") HomeCase.Kind kind);

    @Query("SELECT COALESCE(MAX(h.sortOrder), 0) FROM HomeCase h WHERE h.kind = :kind")
    int maxSortOrder(@Param("kind") HomeCase.Kind kind);
}
