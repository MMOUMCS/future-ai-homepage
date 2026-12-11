package com.futureai.homepage.seo;

import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;

public interface SeoPageRepository extends JpaRepository<SeoPage, String> {

    @Query("SELECT s FROM SeoPage s LEFT JOIN FETCH s.ogImage")
    List<SeoPage> findAllWithImage();
}
