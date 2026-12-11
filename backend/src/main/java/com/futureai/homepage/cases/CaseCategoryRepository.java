package com.futureai.homepage.cases;

import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;

public interface CaseCategoryRepository extends JpaRepository<CaseCategory, String> {

    List<CaseCategory> findAllByOrderBySortOrder();
}
