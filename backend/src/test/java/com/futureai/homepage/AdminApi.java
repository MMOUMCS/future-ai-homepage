package com.futureai.homepage;

import static com.futureai.homepage.AdminSessionSupport.withCsrf;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import com.jayway.jsonpath.JsonPath;
import org.springframework.http.MediaType;
import org.springframework.mock.web.MockHttpSession;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.ResultActions;
import org.springframework.test.web.servlet.request.MockMvcRequestBuilders;

/** 로그인한 관리자로 JSON 요청을 보내는 테스트 도우미. 쓰기 요청에는 CSRF 토큰을 붙인다. */
public record AdminApi(MockMvc mockMvc, MockHttpSession session) {

    public static AdminApi login(MockMvc mockMvc) throws Exception {
        return new AdminApi(mockMvc, AdminSessionSupport.loggedIn(mockMvc));
    }

    public ResultActions get(String url) throws Exception {
        return mockMvc.perform(MockMvcRequestBuilders.get(url)
                .session(session));
    }

    public ResultActions post(String url, String json) throws Exception {
        return mockMvc.perform(withCsrf(mockMvc, session,
                MockMvcRequestBuilders.post(url))
                .contentType(MediaType.APPLICATION_JSON).content(json));
    }

    public ResultActions put(String url, String json) throws Exception {
        return mockMvc.perform(withCsrf(mockMvc, session,
                MockMvcRequestBuilders.put(url))
                .contentType(MediaType.APPLICATION_JSON).content(json));
    }

    public ResultActions delete(String url) throws Exception {
        return mockMvc.perform(withCsrf(mockMvc, session,
                MockMvcRequestBuilders.delete(url)));
    }

    /** 201 응답의 id */
    public long createdId(ResultActions result) throws Exception {
        String body = result.andExpect(status().isCreated()).andReturn().getResponse().getContentAsString();
        return ((Number) JsonPath.read(body, "$.id")).longValue();
    }
}
