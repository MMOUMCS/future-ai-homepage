package com.futureai.homepage.section;

import static org.assertj.core.api.Assertions.assertThat;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import com.futureai.homepage.AdminApi;
import com.futureai.homepage.IntegrationTestSupport;
import com.futureai.homepage.TestMedia;
import com.futureai.homepage.common.content.ContentValidator;
import java.util.List;
import java.util.Map;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.test.web.servlet.MockMvc;
import tools.jackson.databind.JsonNode;
import tools.jackson.databind.json.JsonMapper;

class PageSectionApiTests extends IntegrationTestSupport {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private JdbcTemplate jdbc;

    @Autowired
    private JsonMapper jsonMapper;

    private AdminApi admin;

    @BeforeEach
    void setUp() throws Exception {
        admin = AdminApi.login(mockMvc);
    }

    /** 초기 데이터(V5)가 관리자 화면에서 그대로 다시 저장될 수 있는지: 검사를 통과하고 값이 바뀌지 않는다. */
    @Test
    void seededSectionsPassValidationUnchanged() {
        List<Map<String, Object>> rows = jdbc.queryForList(
                "SELECT page_key, section_key, content::text AS content FROM page_section");
        assertThat(rows).hasSizeGreaterThanOrEqualTo(20);
        for (Map<String, Object> row : rows) {
            SectionSchemas.Def def = SectionSchemas.find((String) row.get("page_key"), (String) row.get("section_key"));
            assertThat(def).as("정의된 섹션 %s/%s", row.get("page_key"), row.get("section_key")).isNotNull();
            JsonNode stored = jsonMapper.readTree((String) row.get("content"));
            JsonNode cleaned = ContentValidator.validate(def.schema(), stored, "content").content();
            assertThat(cleaned).as("%s/%s", row.get("page_key"), row.get("section_key")).isEqualTo(stored);
        }
    }

    @Test
    void publicSectionsAndSite() throws Exception {
        mockMvc.perform(get("/api/public/pages/home/sections"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.business.items.length()").value(3))
                // 영문이 비어 있으면 국문으로 채운다
                // 시안 2 v16 (V8): 한글 제목 슬라이드 3장, 영문이 비면 국문으로 채움, 슬라이드 링크·수치 아이콘은 뺌
                .andExpect(jsonPath("$.hero.items.length()").value(3))
                .andExpect(jsonPath("$.hero.items[0].label.en").value("AI SOLUTION SPECIALIST"))
                .andExpect(jsonPath("$.hero.items[0].link").doesNotExist())
                .andExpect(jsonPath("$.hero.examples").doesNotExist())
                .andExpect(jsonPath("$.overview.eyebrow.ko").value("TRACK RECORD"))
                .andExpect(jsonPath("$.overview.items[0].value").value("48"))
                .andExpect(jsonPath("$.areas.title.ko").value("사업영역"))
                .andExpect(jsonPath("$.try.eyebrow.ko").value("LIVE DEMO"))
                .andExpect(jsonPath("$.figures.items.length()").value(6))
                .andExpect(jsonPath("$.figures.items[0].value").value("2016"))
                .andExpect(jsonPath("$.figures.items[0].icon").doesNotExist())
                .andExpect(jsonPath("$.figures.note.ko").value("수치는 예시 값입니다."))
                .andExpect(jsonPath("$.cert.items.length()").value(8))
                .andExpect(jsonPath("$.cases.title.ko").value("주요 프로젝트"))
                .andExpect(jsonPath("$.news.eyebrow.ko").value("PR CENTER"))
                .andExpect(jsonPath("$.clients.eyebrow.ko").value("CLIENT & PARTNER"));
        mockMvc.perform(get("/api/public/site"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.companyName.ko").value("(주)퓨처에이아이"))
                .andExpect(jsonPath("$.sections['contact-cta'].cta.link").value("/#contact"))
                .andExpect(jsonPath("$.inquiryNotifyEmail").doesNotExist());
        mockMvc.perform(get("/api/public/pages/nothing/sections")).andExpect(status().isNotFound());
    }

    @Test
    void adminListsEverySectionWithSchema() throws Exception {
        admin.get("/api/admin/pages/company/sections")
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.length()").value(SectionSchemas.of("company").size()))
                .andExpect(jsonPath("$[0].sectionKey").value("page-hero"))
                .andExpect(jsonPath("$[0].schema.fields[0].key").value("title"))
                .andExpect(jsonPath("$[0].schema.fields[0].kind").value("LT"));
    }

    @Test
    void saveWithImageHideAndValidate() throws Exception {
        TestMedia.Uploaded image = TestMedia.uploadPng(mockMvc, admin.session());
        String content = """
                {"title":{"ko":"  공지  ","en":""},"lead":"설명\\n두 줄","imageId":%d,"unknown":"버림"}
                """.formatted(image.id());
        admin.put("/api/admin/pages/notice/sections/page-hero", "{\"content\":%s,\"visible\":true}".formatted(content))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.content.title.ko").value("공지"))
                .andExpect(jsonPath("$.content.title.en").doesNotExist())
                .andExpect(jsonPath("$.content.lead.ko").value("설명\n두 줄"))
                .andExpect(jsonPath("$.content.unknown").doesNotExist())
                .andExpect(jsonPath("$.content.imageId").value(image.id()))
                .andExpect(jsonPath("$.content.image.url").value(image.url()));
        mockMvc.perform(get("/api/public/pages/notice/sections"))
                .andExpect(jsonPath("$['page-hero'].image.url").value(image.url()))
                .andExpect(jsonPath("$['page-hero'].imageId").doesNotExist());

        // 섹션에서 쓰는 이미지는 지울 수 없다
        admin.delete("/api/admin/media/" + image.id()).andExpect(status().isConflict());

        admin.put("/api/admin/pages/notice/sections/page-hero", "{\"content\":{\"title\":\"공지사항\"},\"visible\":false}")
                .andExpect(status().isOk());
        mockMvc.perform(get("/api/public/pages/notice/sections"))
                .andExpect(jsonPath("$['page-hero']").doesNotExist());
        admin.delete("/api/admin/media/" + image.id()).andExpect(status().isNoContent());
        admin.put("/api/admin/pages/notice/sections/page-hero", "{\"content\":{\"title\":\"공지사항\"},\"visible\":true}")
                .andExpect(status().isOk());
    }

    @Test
    void rejectsBadContent() throws Exception {
        admin.put("/api/admin/pages/common/sections/contact-cta",
                        "{\"content\":{\"cta\":{\"label\":\"버튼\",\"link\":\"javascript:alert(1)\"}},\"visible\":true}")
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.errors[0].field").value("content.cta.link"));
        admin.put("/api/admin/pages/common/sections/contact-cta",
                        "{\"content\":{\"cta\":{\"label\":\"버튼\",\"link\":\"//evil.example\"}},\"visible\":true}")
                .andExpect(status().isBadRequest());
        admin.put("/api/admin/pages/home/sections/hero",
                        "{\"content\":{\"imageId\":99999999},\"visible\":true}")
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.errors[0].field").value("content.imageId"));
        admin.put("/api/admin/pages/home/sections/overview",
                        "{\"content\":{\"title\":{\"ko\":\"%s\"}},\"visible\":true}".formatted("가".repeat(201)))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.errors[0].field").value("content.title.ko"));
        admin.put("/api/admin/pages/home/sections/security",
                        "{\"content\":{\"items\":[{},{},{},{},{},{},{}]},\"visible\":true}")
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.errors[0].field").value("content.items"));
        // 시안 2 v16: 슬라이드 6장, 없는 슬라이드 사진, 수치 7개, 인증 13개·긴 이름, 사업영역 카드 사진 6장
        admin.put("/api/admin/pages/home/sections/hero",
                        "{\"content\":{\"items\":[{},{},{},{},{},{}]},\"visible\":true}")
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.errors[0].field").value("content.items"));
        admin.put("/api/admin/pages/home/sections/hero",
                        "{\"content\":{\"items\":[{\"title\":\"A\",\"imageId\":99999999}]},\"visible\":true}")
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.errors[0].field").value("content.items[0].imageId"));
        admin.put("/api/admin/pages/home/sections/figures",
                        "{\"content\":{\"items\":[{},{},{},{},{},{},{}]},\"visible\":true}")
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.errors[0].field").value("content.items"));
        admin.put("/api/admin/pages/home/sections/cert",
                        "{\"content\":{\"items\":[{},{},{},{},{},{},{},{},{},{},{},{},{}]},\"visible\":true}")
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.errors[0].field").value("content.items"));
        admin.put("/api/admin/pages/home/sections/cert",
                        "{\"content\":{\"items\":[{\"title\":{\"ko\":\"%s\"}}]},\"visible\":true}".formatted("가".repeat(31)))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.errors[0].field").value("content.items[0].title.ko"));
        admin.put("/api/admin/pages/home/sections/areas",
                        "{\"content\":{\"items\":[{},{},{},{},{},{}]},\"visible\":true}")
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.errors[0].field").value("content.items"));
        admin.put("/api/admin/pages/home/sections/showcase",
                        "{\"content\":{\"items\":[{\"slides\":[{\"title\":\"카드\",\"link\":\"javascript:x\"}]}]},\"visible\":true}")
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.errors[0].field").value("content.items[0].slides[0].link"));
        admin.put("/api/admin/pages/home/sections/showcase",
                        "{\"content\":{\"items\":[{},{},{},{}]},\"visible\":true}")
                .andExpect(status().isBadRequest());
        admin.put("/api/admin/pages/home/sections/nothing", "{\"content\":{},\"visible\":true}")
                .andExpect(status().isBadRequest());
    }

    @Test
    void adminRequiresLoginAndCsrf() throws Exception {
        mockMvc.perform(get("/api/admin/pages/home/sections")).andExpect(status().isUnauthorized());
        mockMvc.perform(org.springframework.test.web.servlet.request.MockMvcRequestBuilders
                        .put("/api/admin/pages/home/sections/hero").session(admin.session())
                        .contentType("application/json").content("{\"content\":{},\"visible\":true}"))
                .andExpect(status().isForbidden());
    }
}
