package com.futureai.homepage.company;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import com.futureai.homepage.AdminApi;
import com.futureai.homepage.IntegrationTestSupport;
import com.futureai.homepage.TestMedia;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.test.web.servlet.MockMvc;

class CompanyApiTests extends IntegrationTestSupport {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private JdbcTemplate jdbc;

    private AdminApi admin;

    @BeforeEach
    void setUp() throws Exception {
        jdbc.update("DELETE FROM company_history");
        jdbc.update("DELETE FROM partner");
        admin = AdminApi.login(mockMvc);
    }

    @Test
    void historyIsOrderedByYearAndHidesInvisible() throws Exception {
        TestMedia.Uploaded image = TestMedia.uploadPng(mockMvc, admin.session());
        admin.createdId(admin.post("/api/admin/company/history", history(2025, "나중", "true", image.id())));
        long hidden = admin.createdId(admin.post("/api/admin/company/history", history(2024, "숨김", "false", null)));
        admin.createdId(admin.post("/api/admin/company/history", history(2008, "설립", "true", null)));

        mockMvc.perform(get("/api/public/company/history"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.length()").value(2))
                .andExpect(jsonPath("$[0].year").value(2008))
                .andExpect(jsonPath("$[1].image.url").value(image.url()))
                .andExpect(jsonPath("$[1].items[0].en").value("항목"))
                .andExpect(jsonPath("$[1].title.en").value("나중"));
        admin.get("/api/admin/company/history").andExpect(jsonPath("$.length()").value(3));

        admin.put("/api/admin/company/history/" + hidden, history(2024, "보임", "true", null))
                .andExpect(status().isOk()).andExpect(jsonPath("$.title.ko").value("보임"));
        admin.delete("/api/admin/company/history/" + hidden).andExpect(status().isNoContent());
        admin.delete("/api/admin/company/history/" + hidden).andExpect(status().isNotFound());
    }

    @Test
    void historyValidation() throws Exception {
        admin.post("/api/admin/company/history", "{\"year\":1800,\"title\":{\"ko\":\"x\"},\"visible\":true}")
                .andExpect(status().isBadRequest()).andExpect(jsonPath("$.errors[0].field").value("year"));
        admin.post("/api/admin/company/history", "{\"year\":2020,\"title\":{\"ko\":\" \"},\"items\":[{\"ko\":\"\"}],\"visible\":true}")
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.errors[0].field").value("title.ko"))
                .andExpect(jsonPath("$.errors[1].field").value("items[0].ko"));
        admin.post("/api/admin/company/history", history(2020, "이미지", "true", 99999999L))
                .andExpect(status().isBadRequest()).andExpect(jsonPath("$.errors[0].field").value("imageId"));
    }

    @Test
    void partnersCrudReorderAndIcon() throws Exception {
        long a = admin.createdId(admin.post("/api/admin/partners", partner("가 기관", "scale", true)));
        long b = admin.createdId(admin.post("/api/admin/partners", partner("나 기관", null, true)));
        admin.createdId(admin.post("/api/admin/partners", partner("숨김 기관", null, false)));

        mockMvc.perform(get("/api/public/partners"))
                .andExpect(jsonPath("$.length()").value(2))
                .andExpect(jsonPath("$[0].name.ko").value("가 기관"))
                .andExpect(jsonPath("$[0].icon").value("scale"))
                .andExpect(jsonPath("$[1].icon").value("bldg"));

        String all = admin.get("/api/admin/partners").andReturn().getResponse().getContentAsString();
        long c = ((Number) com.jayway.jsonpath.JsonPath.read(all, "$[2].id")).longValue();
        admin.put("/api/admin/partners/order", "{\"ids\":[%d,%d,%d]}".formatted(b, a, c)).andExpect(status().isNoContent());
        mockMvc.perform(get("/api/public/partners")).andExpect(jsonPath("$[0].name.ko").value("나 기관"));
        admin.put("/api/admin/partners/order", "{\"ids\":[%d]}".formatted(b)).andExpect(status().isConflict());

        admin.put("/api/admin/partners/" + a, partner("가 기관", "<script>", true))
                .andExpect(status().isBadRequest()).andExpect(jsonPath("$.errors[0].field").value("icon"));
        admin.delete("/api/admin/partners/" + a).andExpect(status().isNoContent());
        mockMvc.perform(get("/api/public/partners")).andExpect(jsonPath("$.length()").value(1));
    }

    private static String history(int year, String title, String visible, Long imageId) {
        return """
                {"year":%d,"title":{"ko":"%s"},"items":[{"ko":"항목"}],"imageId":%s,"visible":%s}
                """.formatted(year, title, imageId, visible);
    }

    private static String partner(String name, String icon, boolean visible) {
        return "{\"name\":{\"ko\":\"%s\"},\"icon\":%s,\"visible\":%s}"
                .formatted(name, icon == null ? "null" : "\"" + icon + "\"", visible);
    }
}
