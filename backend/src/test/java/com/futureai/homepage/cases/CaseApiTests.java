package com.futureai.homepage.cases;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import com.futureai.homepage.AdminApi;
import com.futureai.homepage.IntegrationTestSupport;
import com.jayway.jsonpath.JsonPath;
import java.util.List;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.test.web.servlet.MockMvc;

class CaseApiTests extends IntegrationTestSupport {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private JdbcTemplate jdbc;

    private AdminApi admin;

    @BeforeEach
    void setUp() throws Exception {
        jdbc.update("DELETE FROM project_case");
        jdbc.update("DELETE FROM home_case");
        admin = AdminApi.login(mockMvc);
    }

    @Test
    void casesFilterAndSolutions() throws Exception {
        Long flux = jdbc.queryForObject("SELECT id FROM solution WHERE slug = 'flux'", Long.class);
        admin.createdId(admin.post("/api/admin/cases", caseForm("genai", 2024, "생성형 사례", true, flux, true)));
        admin.createdId(admin.post("/api/admin/cases", caseForm("genai", 2026, "최신 사례", false, null, true)));
        long hidden = admin.createdId(admin.post("/api/admin/cases", caseForm("si", 2025, "숨김 사례", true, null, false)));

        mockMvc.perform(get("/api/public/cases"))
                .andExpect(jsonPath("$.length()").value(2))
                .andExpect(jsonPath("$[0].year").value(2026))
                .andExpect(jsonPath("$[1].solutions[0].slug").value("flux"))
                .andExpect(jsonPath("$[0].client").doesNotExist());
        mockMvc.perform(get("/api/public/cases?major=true")).andExpect(jsonPath("$.length()").value(1));
        mockMvc.perform(get("/api/public/cases?category=si")).andExpect(jsonPath("$.length()").value(0));

        admin.get("/api/admin/cases?category=genai&size=1")
                .andExpect(jsonPath("$.totalElements").value(2))
                .andExpect(jsonPath("$.items.length()").value(1));
        admin.get("/api/admin/cases?q=%25").andExpect(jsonPath("$.totalElements").value(0));
        admin.get("/api/admin/cases?q=숨김").andExpect(jsonPath("$.items[0].id").value(hidden));
        admin.get("/api/admin/cases?year=2025").andExpect(jsonPath("$.totalElements").value(1));

        admin.post("/api/admin/cases", caseForm("nope", 2024, "분류 오류", false, null, true))
                .andExpect(status().isBadRequest()).andExpect(jsonPath("$.errors[0].field").value("categoryCode"));
        admin.delete("/api/admin/cases/" + hidden).andExpect(status().isNoContent());
    }

    @Test
    void categoriesCanBeRenamedOnly() throws Exception {
        admin.put("/api/admin/case-categories/si", "{\"tag\":\"SI\",\"name\":{\"ko\":\"SI 사업\",\"en\":\"SI\"}}")
                .andExpect(status().isOk()).andExpect(jsonPath("$.name.ko").value("SI 사업"));
        mockMvc.perform(get("/api/public/case-categories"))
                .andExpect(jsonPath("$.length()").value(4))
                .andExpect(jsonPath("$[0].name.ko").value("SI 사업"));
        admin.put("/api/admin/case-categories/si", "{\"tag\":\"SI\",\"name\":{\"ko\":\"SI 서비스\",\"en\":\"SI Services\"},\"description\":{\"ko\":\"구축·운영·유지관리\",\"en\":\"Build, operation and maintenance\"}}")
                .andExpect(status().isOk());
        admin.put("/api/admin/case-categories/nope", "{\"tag\":\"X\",\"name\":{\"ko\":\"X\"}}")
                .andExpect(status().isNotFound());
    }

    @Test
    void homeCasesAreSeparateByKind() throws Exception {
        long f1 = admin.createdId(admin.post("/api/admin/home-cases", home("FEATURED", "사법기관", "scale", "court", null)));
        long f2 = admin.createdId(admin.post("/api/admin/home-cases", home("FEATURED", "세무 행정기관", "coin", "gov", null)));
        admin.createdId(admin.post("/api/admin/home-cases", home("MAJOR", "치안 기관", "ic-badge", "gov", 68)));

        mockMvc.perform(get("/api/public/home-cases?kind=FEATURED"))
                .andExpect(jsonPath("$.length()").value(2))
                .andExpect(jsonPath("$[0].client.ko").value("사법기관"))
                .andExpect(jsonPath("$[0].icon").value("scale"));
        mockMvc.perform(get("/api/public/home-cases?kind=MAJOR"))
                .andExpect(jsonPath("$.length()").value(1))
                .andExpect(jsonPath("$[0].progress").value(68));
        // 구축사례 화면 목록과 섞이지 않는다
        mockMvc.perform(get("/api/public/cases")).andExpect(jsonPath("$.length()").value(0));

        admin.put("/api/admin/home-cases/order?kind=FEATURED", "{\"ids\":[%d,%d]}".formatted(f2, f1))
                .andExpect(status().isNoContent());
        mockMvc.perform(get("/api/public/home-cases?kind=FEATURED")).andExpect(jsonPath("$[0].client.ko").value("세무 행정기관"));
        admin.put("/api/admin/home-cases/order?kind=MAJOR", "{\"ids\":[%d,%d]}".formatted(f2, f1))
                .andExpect(status().isConflict());

        admin.post("/api/admin/home-cases", home("MAJOR", "기관", "bldg", "space", 120))
                .andExpect(status().isBadRequest());
        admin.post("/api/admin/home-cases", home("OTHER", "기관", "bldg", "gov", null))
                .andExpect(status().isBadRequest());
        mockMvc.perform(get("/api/public/home-cases?kind=OTHER")).andExpect(status().isBadRequest());

        String body = admin.get("/api/admin/home-cases?kind=FEATURED").andReturn().getResponse().getContentAsString();
        List<Integer> ids = JsonPath.read(body, "$[*].id");
        admin.put("/api/admin/home-cases/" + ids.get(0), home("MAJOR", "세무 행정기관 수정", "coin", "gov", null))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.kind").value("FEATURED"))
                .andExpect(jsonPath("$.client.ko").value("세무 행정기관 수정"));
    }

    private static String caseForm(String category, int year, String title, boolean major, Long solutionId,
                                   boolean visible) {
        return """
                {"categoryCode":"%s","year":%d,"title":{"ko":"%s"},"summary":{"ko":"요약"},"major":%s,
                 "solutionIds":%s,"visible":%s}
                """.formatted(category, year, title, major, solutionId == null ? "[]" : "[" + solutionId + "]",
                visible);
    }

    private static String home(String kind, String client, String icon, String scene, Integer progress) {
        return """
                {"kind":"%s","client":{"ko":"%s"},"title":{"ko":"사업"},"period":{"ko":"3개년"},"icon":"%s",
                 "scene":"%s","progress":%s,"visible":true}
                """.formatted(kind, client, icon, scene, progress);
    }
}
