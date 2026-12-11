package com.futureai.homepage.setting;

import static com.futureai.homepage.AdminSessionSupport.loggedIn;
import static com.futureai.homepage.AdminSessionSupport.withCsrf;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import com.futureai.homepage.IntegrationTestSupport;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.MediaType;
import org.springframework.mock.web.MockHttpSession;
import org.springframework.test.web.servlet.MockMvc;

class SiteSettingApiTests extends IntegrationTestSupport {

    @Autowired
    private MockMvc mockMvc;

    @Test
    void seededValuesCanBeReadAndUpdated() throws Exception {
        MockHttpSession session = loggedIn(mockMvc);
        mockMvc.perform(get("/api/admin/settings").session(session))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.companyName.ko").value("(주)퓨처에이아이"));

        mockMvc.perform(withCsrf(mockMvc, session, put("/api/admin/settings"))
                        .contentType(MediaType.APPLICATION_JSON).content(body("notify@test.local", "02-123-4567")))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.inquiryNotifyEmail").value("notify@test.local"))
                .andExpect(jsonPath("$.fax").doesNotExist())
                .andExpect(jsonPath("$.address.en").doesNotExist());

        mockMvc.perform(withCsrf(mockMvc, session, put("/api/admin/settings"))
                        .contentType(MediaType.APPLICATION_JSON).content(body("not-an-email", "abc")))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.errors.length()").value(2));
    }

    @Test
    void requiresLogin() throws Exception {
        mockMvc.perform(get("/api/admin/settings")).andExpect(status().isUnauthorized());
    }

    private static String body(String notify, String tel) {
        return """
                {"inquiryNotifyEmail":"%s","companyName":{"ko":"회사"},"ceoName":{"ko":"대표"},
                 "businessRegNo":"123-45-67890","tel":"%s","fax":"","contactEmail":"contact@test.local",
                 "address":{"ko":"서울","en":" "},"footerSlogan":{"ko":"문구","en":"Slogan"}}
                """.formatted(notify, tel);
    }
}
