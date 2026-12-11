package com.futureai.homepage.security;

import static org.assertj.core.api.Assertions.assertThat;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.request;

import com.futureai.homepage.AdminSessionSupport;
import com.futureai.homepage.IntegrationTestSupport;
import java.util.ArrayList;
import java.util.List;
import java.util.Set;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Qualifier;
import org.springframework.http.HttpMethod;
import org.springframework.mock.web.MockHttpSession;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.web.bind.annotation.RequestMethod;
import org.springframework.web.servlet.mvc.method.annotation.RequestMappingHandlerMapping;

/**
 * 모든 관리자 API(/api/admin/**)가 로그인 없이는 막히는지 확인한다.
 * 컨트롤러에 등록된 경로를 모두 찾아 검사하므로, 새 관리자 API를 추가하면 자동으로 이 검사 대상이 된다.
 */
class AdminEndpointSecurityTests extends IntegrationTestSupport {

    /** 로그인 전에 써야 해서 공개된 관리자 경로. */
    private static final Set<String> PUBLIC_ADMIN_PATHS = Set.of("/api/admin/auth/csrf", "/api/admin/auth/login");

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    @Qualifier("requestMappingHandlerMapping")
    private RequestMappingHandlerMapping handlerMapping;

    @Test
    void everyAdminEndpointRequiresLogin() throws Exception {
        List<Endpoint> endpoints = adminEndpoints();
        assertThat(endpoints).as("검사할 관리자 API가 하나도 없으면 경로 수집이 잘못된 것").hasSizeGreaterThan(10);

        List<String> failures = new ArrayList<>();
        for (Endpoint endpoint : endpoints) {
            // 1) 세션·CSRF 토큰 없이: 조회는 401, 상태 변경은 CSRF 검사에서 403
            int bare = mockMvc.perform(request(endpoint.method(), endpoint.path())).andReturn().getResponse().getStatus();
            int expectedBare = endpoint.method() == HttpMethod.GET ? 401 : 403;
            if (bare != expectedBare) {
                failures.add("%s %s (토큰 없음) → %d, 기대 %d".formatted(endpoint.method(), endpoint.path(), bare, expectedBare));
            }

            // 2) 로그인하지 않은 세션 + 올바른 CSRF 토큰: 401
            MockHttpSession session = new MockHttpSession();
            String token = AdminSessionSupport.csrfToken(mockMvc, session);
            int anonymous = mockMvc.perform(request(endpoint.method(), endpoint.path())
                            .session(session).header("X-XSRF-TOKEN", token))
                    .andReturn().getResponse().getStatus();
            if (anonymous != 401) {
                failures.add("%s %s (로그인 안 함) → %d, 기대 401".formatted(endpoint.method(), endpoint.path(), anonymous));
            }
        }
        assertThat(failures).as("로그인 없이 열린 관리자 API").isEmpty();
    }

    private List<Endpoint> adminEndpoints() {
        List<Endpoint> endpoints = new ArrayList<>();
        handlerMapping.getHandlerMethods().forEach((info, handler) -> {
            Set<RequestMethod> methods = info.getMethodsCondition().getMethods();
            for (String pattern : info.getPatternValues()) {
                if (!pattern.startsWith("/api/admin/") || PUBLIC_ADMIN_PATHS.contains(pattern)) {
                    continue;
                }
                String path = pattern.replaceAll("\\{[^}]+}", "1");
                if (methods.isEmpty()) {
                    endpoints.add(new Endpoint(HttpMethod.GET, path));
                } else {
                    methods.forEach(method -> endpoints.add(new Endpoint(method.asHttpMethod(), path)));
                }
            }
        });
        return endpoints;
    }

    private record Endpoint(HttpMethod method, String path) {
    }
}
