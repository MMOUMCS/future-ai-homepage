package com.futureai.homepage.solution;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import com.futureai.homepage.AdminApi;
import com.futureai.homepage.IntegrationTestSupport;
import com.futureai.homepage.TestMedia;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.test.web.servlet.MockMvc;

/** 솔루션과 사업영역 (사업영역이 솔루션을 연결하므로 함께 검사한다). 초기 데이터 위에 테스트용 항목을 더한다. */
class SolutionBusinessApiTests extends IntegrationTestSupport {

    @Autowired
    private MockMvc mockMvc;

    private AdminApi admin;

    @BeforeEach
    void setUp() throws Exception {
        admin = AdminApi.login(mockMvc);
    }

    @Test
    void seededDataIsPublic() throws Exception {
        mockMvc.perform(get("/api/public/solutions"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[0].slug").value("flux"));
        mockMvc.perform(get("/api/public/solutions/flux"))
                .andExpect(jsonPath("$.content.features[0].title.ko").value("흐름 설계"))
                .andExpect(jsonPath("$.content.features[0].title.en").value("흐름 설계"));
        mockMvc.perform(get("/api/public/business-areas/genai"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.solutions[0].slug").value("atlas"))
                .andExpect(jsonPath("$.next.slug").value("data"))
                .andExpect(jsonPath("$.content.whyCards[0].icon").value("chat"));
        mockMvc.perform(get("/api/public/business-areas/nothing")).andExpect(status().isNotFound());
    }

    @Test
    void solutionLifecycle() throws Exception {
        long id = admin.createdId(admin.post("/api/admin/solutions", solution("t-sol", "TSOL", "true")));
        admin.post("/api/admin/solutions", solution("t-sol", "DUP", "true"))
                .andExpect(status().isBadRequest()).andExpect(jsonPath("$.errors[0].field").value("slug"));
        admin.post("/api/admin/solutions", solution("Bad Slug!", "X", "true"))
                .andExpect(status().isBadRequest()).andExpect(jsonPath("$.errors[0].field").value("slug"));
        admin.post("/api/admin/solutions", """
                {"slug":"t-bad","name":"X","groupCode":"AI","function":{"ko":"기능"},
                 "content":{"features":[{"description":"설명만"}]},"visible":true}
                """).andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.errors[0].field").value("content.features[0].title"));

        mockMvc.perform(get("/api/public/solutions/t-sol"))
                .andExpect(jsonPath("$.content.advantages[0].ko").value("효과"));

        // 사업영역에 연결하면 삭제할 수 없다
        TestMedia.Uploaded image = TestMedia.uploadPng(mockMvc, admin.session());
        TestMedia.Uploaded hero = TestMedia.uploadPng(mockMvc, admin.session());
        long areaId = admin.createdId(admin.post("/api/admin/business-areas",
                area("t-area", id, image.id(), "true").replace("\"visible\"", "\"heroImageId\":" + hero.id() + ",\"visible\"")));
        mockMvc.perform(get("/api/public/business-areas/t-area"))
                .andExpect(jsonPath("$.solutions[0].slug").value("t-sol"))
                .andExpect(jsonPath("$.heroImage.url").value(hero.url()))
                .andExpect(jsonPath("$.content.whyCards[0].image.url").value(image.url()))
                .andExpect(jsonPath("$.content.whyCards[0].imageId").doesNotExist());
        admin.delete("/api/admin/solutions/" + id).andExpect(status().isConflict());
        admin.delete("/api/admin/media/" + image.id()).andExpect(status().isConflict());
        admin.delete("/api/admin/media/" + hero.id()).andExpect(status().isConflict());
        admin.get("/api/admin/business-areas/" + areaId).andExpect(jsonPath("$.heroImageId").value(hero.id()));

        // 숨긴 솔루션은 공개 목록·사업영역 연결에서 빠진다
        admin.put("/api/admin/solutions/" + id, solution("t-sol", "TSOL", "false")).andExpect(status().isOk());
        mockMvc.perform(get("/api/public/solutions/t-sol")).andExpect(status().isNotFound());
        mockMvc.perform(get("/api/public/business-areas/t-area")).andExpect(jsonPath("$.solutions.length()").value(0));

        admin.delete("/api/admin/business-areas/" + areaId).andExpect(status().isNoContent());
        admin.delete("/api/admin/media/" + image.id()).andExpect(status().isNoContent());
        admin.delete("/api/admin/media/" + hero.id()).andExpect(status().isNoContent());
        admin.delete("/api/admin/solutions/" + id).andExpect(status().isNoContent());
    }

    @Test
    void businessAreaValidation() throws Exception {
        admin.post("/api/admin/business-areas", """
                {"slug":"t-area2","name":{"ko":"영역"},"solutionIds":[99999999],
                 "content":{"whyCards":[{"icon":"nope","title":{"ko":"카드"}}]},"visible":true}
                """).andExpect(status().isBadRequest()).andExpect(jsonPath("$.errors[0].field").value("solutionIds"));
        admin.post("/api/admin/business-areas", """
                {"slug":"t-area2","name":{"ko":"영역"},
                 "content":{"whyCards":[{"icon":"nope","title":{"ko":"카드"}}]},"visible":true}
                """).andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.errors[0].field").value("content.whyCards[0].icon"));
        admin.post("/api/admin/business-areas", """
                {"slug":"genai","name":{"ko":"중복"},"visible":true}
                """).andExpect(status().isBadRequest()).andExpect(jsonPath("$.errors[0].field").value("slug"));
        admin.get("/api/admin/content-schemas")
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.businessArea.fields[0].key").value("whyCards"))
                .andExpect(jsonPath("$.options.orgIcons[0]").value("bldg"));
    }

    private static String solution(String slug, String name, String visible) {
        return """
                {"slug":"%s","name":"%s","groupCode":"AI","function":{"ko":"기능"},
                 "content":{"advantages":[{"ko":"효과"}]},"visible":%s}
                """.formatted(slug, name, visible);
    }

    private static String area(String slug, long solutionId, long imageId, String visible) {
        return """
                {"slug":"%s","name":{"ko":"영역"},"solutionIds":[%d],
                 "content":{"whyCards":[{"icon":"chat","title":{"ko":"카드"},"items":[{"ko":"항목"}],"imageId":%d}]},
                 "visible":%s}
                """.formatted(slug, solutionId, imageId, visible);
    }
}
