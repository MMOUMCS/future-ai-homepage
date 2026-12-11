package com.futureai.homepage;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import com.jayway.jsonpath.JsonPath;
import org.springframework.http.MediaType;
import org.springframework.mock.web.MockHttpSession;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.ResultActions;
import org.springframework.test.web.servlet.request.AbstractMockHttpServletRequestBuilder;

/** 테스트에서 브라우저처럼 CSRF 토큰을 받고 로그인하는 도우미. */
public final class AdminSessionSupport {

    private AdminSessionSupport() {
    }

    public static String csrfToken(MockMvc mockMvc, MockHttpSession session) throws Exception {
        String body = mockMvc.perform(get("/api/admin/auth/csrf").session(session))
                .andExpect(status().isOk())
                .andReturn().getResponse().getContentAsString();
        return JsonPath.read(body, "$.token");
    }

    public static ResultActions login(MockMvc mockMvc, MockHttpSession session, String username, String password)
            throws Exception {
        String token = csrfToken(mockMvc, session);
        return mockMvc.perform(post("/api/admin/auth/login").session(session)
                .header("X-XSRF-TOKEN", token)
                .contentType(MediaType.APPLICATION_JSON)
                .content("{\"username\":\"%s\",\"password\":\"%s\"}".formatted(username, password)));
    }

    /** 로그인한 세션. 이후 요청에는 withCsrf()로 새 CSRF 토큰을 붙인다. */
    public static MockHttpSession loggedIn(MockMvc mockMvc) throws Exception {
        MockHttpSession session = new MockHttpSession();
        login(mockMvc, session, IntegrationTestSupport.ADMIN_USERNAME, IntegrationTestSupport.ADMIN_PASSWORD)
                .andExpect(status().isOk());
        return session;
    }

    public static <T extends AbstractMockHttpServletRequestBuilder<?>> T withCsrf(MockMvc mockMvc, MockHttpSession session,
                                                                       T request) throws Exception {
        request.session(session).header("X-XSRF-TOKEN", csrfToken(mockMvc, session));
        return request;
    }
}
