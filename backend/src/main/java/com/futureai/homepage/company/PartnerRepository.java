package com.futureai.homepage.company;

import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;

public interface PartnerRepository extends JpaRepository<Partner, Long> {

    @Query("SELECT p FROM Partner p LEFT JOIN FETCH p.logo ORDER BY p.sortOrder, p.id")
    List<Partner> findAllOrdered();

    @Query("SELECT p FROM Partner p LEFT JOIN FETCH p.logo WHERE p.visible = true ORDER BY p.sortOrder, p.id")
    List<Partner> findVisible();

    @Query("SELECT COALESCE(MAX(p.sortOrder), 0) FROM Partner p")
    int maxSortOrder();
}
