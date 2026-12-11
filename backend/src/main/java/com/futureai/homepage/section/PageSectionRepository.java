package com.futureai.homepage.section;

import java.util.List;
import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;

public interface PageSectionRepository extends JpaRepository<PageSection, Long> {

    List<PageSection> findByPageKey(String pageKey);

    Optional<PageSection> findByPageKeyAndSectionKey(String pageKey, String sectionKey);
}
