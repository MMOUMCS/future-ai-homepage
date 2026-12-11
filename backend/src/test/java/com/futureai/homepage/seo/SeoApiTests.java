package com.futureai.homepage.seo;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import com.futureai.homepage.AdminApi;
import com.futureai.homepage.IntegrationTestSupport;
import com.futureai.homepage.TestMedia;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.test.web.servlet.MockMvc;

class SeoApiTests extends IntegrationTestSupport {

    @Autowired
    private MockMvc mockMvc;

    @Test
    void emptyFieldsFallBackToDefault() throws Exception {
        AdminApi admin = AdminApi.login(mockMvc);
        admin.get("/api/admin/seo")
                .andExpect(jsonPath("$.length()").value(8))
                .andExpect(jsonPath("$[0].pageKey").value("default"));
        mockMvc.perform(get("/api/public/seo/contact"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.title.ko").value("FUTURE AI | 공공 AX 전문기업"))
                .andExpect(jsonPath("$.ogImage").doesNotExist());

        TestMedia.Uploaded image = TestMedia.uploadPng(mockMvc, admin.session());
        admin.put("/api/admin/seo/contact", """
                {"title":{"ko":"문의 | FUTURE AI","en":"Contact | FUTURE AI"},"description":{"ko":""},
                 "keywords":{"ko":"문의, AI"},"ogImageId":%d}
                """.formatted(image.id())).andExpect(status().isOk());
        mockMvc.perform(get("/api/public/seo/contact"))
                .andExpect(jsonPath("$.title.en").value("Contact | FUTURE AI"))
                .andExpect(jsonPath("$.description.ko").value(org.hamcrest.Matchers.startsWith("공공의 데이터를")))
                .andExpect(jsonPath("$.keywords.en").value("문의, AI"))
                .andExpect(jsonPath("$.ogImage.url").value(image.url()));

        admin.put("/api/admin/seo/contact", "{\"title\":{\"ko\":\"%s\"}}".formatted("가".repeat(71)))
                .andExpect(status().isBadRequest()).andExpect(jsonPath("$.errors[0].field").value("title.ko"));
        admin.put("/api/admin/seo/nothing", "{}").andExpect(status().isNotFound());
        mockMvc.perform(get("/api/public/seo/nothing")).andExpect(status().isNotFound());
        admin.put("/api/admin/seo/contact", "{\"title\":{\"ko\":\"\"}}").andExpect(status().isOk());
        admin.delete("/api/admin/media/" + image.id()).andExpect(status().isNoContent());
    }
}
