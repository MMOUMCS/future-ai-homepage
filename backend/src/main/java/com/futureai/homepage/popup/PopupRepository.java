package com.futureai.homepage.popup;

import java.time.Instant;
import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

public interface PopupRepository extends JpaRepository<Popup, Long> {

    @Query("SELECT p FROM Popup p LEFT JOIN FETCH p.image LEFT JOIN FETCH p.imageEn ORDER BY p.sortOrder, p.id")
    List<Popup> findAllOrdered();

    /** 지금 노출할 팝업: 사용 중이고 시작 시각이 지났으며 종료 시각 전. */
    @Query("""
            SELECT p FROM Popup p LEFT JOIN FETCH p.image LEFT JOIN FETCH p.imageEn
            WHERE p.active = true AND p.startsAt <= :now AND (p.endsAt IS NULL OR p.endsAt > :now)
            ORDER BY p.sortOrder, p.id
            """)
    List<Popup> findVisible(@Param("now") Instant now);

    @Query("SELECT coalesce(max(p.sortOrder), 0) FROM Popup p")
    int maxSortOrder();
}
