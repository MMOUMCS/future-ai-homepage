package com.futureai.homepage.common.content;

import com.futureai.homepage.business.BusinessAreaService;
import com.futureai.homepage.solution.SolutionService;
import java.util.Map;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RestController;

/** 관리자 화면이 JSON 입력 칸을 그릴 때 쓰는 구조 정의와 고를 수 있는 디자인 값. */
@RestController
public class ContentSchemaController {

    public record Schemas(ContentSchema solution, ContentSchema businessArea, Map<String, Object> options) {
    }

    @GetMapping("/api/admin/content-schemas")
    public Schemas schemas() {
        return new Schemas(SolutionService.CONTENT, BusinessAreaService.CONTENT, Map.of(
                "orgIcons", DesignOptions.ORG_ICONS,
                "scenes", DesignOptions.SCENES,
                "featureIcons", DesignOptions.FEATURE_ICONS));
    }
}
