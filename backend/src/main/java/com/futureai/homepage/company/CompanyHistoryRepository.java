package com.futureai.homepage.company;

import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;

public interface CompanyHistoryRepository extends JpaRepository<CompanyHistory, Long> {

    @Query("SELECT h FROM CompanyHistory h LEFT JOIN FETCH h.image ORDER BY h.year, h.sortOrder, h.id")
    List<CompanyHistory> findAllOrdered();

    @Query("SELECT h FROM CompanyHistory h LEFT JOIN FETCH h.image WHERE h.visible = true ORDER BY h.year, h.sortOrder, h.id")
    List<CompanyHistory> findVisible();
}
