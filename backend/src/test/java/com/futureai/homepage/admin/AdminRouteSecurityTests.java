package com.futureai.homepage.admin;

import static org.assertj.core.api.Assertions.assertThat;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.request;

import com.futureai.homepage.IntegrationTestSupport;
import java.util.ArrayList;
import java.util.List;
import java.util.Set;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Qualifier;
import org.springframework.http.HttpMethod;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.web.bind.annotation.RequestMethod;
import org.springframework.web.servlet.mvc.method.annotation.RequestMappingHandlerMapping;

/**
 * /api/admin/** 의 모든 API가 로그인 없이 401을 돌려주는지 확인한다.
 * 새 관리자 API를 추가하면 자동으로 검사 대상에 들어간다.
 */
class AdminRouteSecurityTests extends IntegrationTestSupport {

    private static final Set<String> OPEN = Set.of("/api/admin/auth/csrf", "/api/admin/auth/login");

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    @Qualifier("requestMappingHandlerMapping")
    private RequestMappingHandlerMapping mapping;

    @Test
    void everyAdminRouteRequiresLogin() throws Exception {
        List<String> checked = new ArrayList<>();
        for (var info : mapping.getHandlerMethods().keySet()) {
            for (String pattern : info.getPatternValues()) {
                if (!pattern.startsWith("/api/admin/") || OPEN.contains(pattern)) {
                    continue;
                }
                String url = pattern.replaceAll("\\{[^}]+}", "1");
                Set<RequestMethod> methods = info.getMethodsCondition().getMethods();
                for (RequestMethod method : methods.isEmpty() ? Set.of(RequestMethod.GET) : methods) {
                    int status = mockMvc.perform(request(HttpMethod.valueOf(method.name()), url))
                            .andReturn().getResponse().getStatus();
                    // 쓰기 요청은 CSRF 검사(403)가 먼저 걸릴 수 있다. 어느 쪽이든 처리되지 않아야 한다.
                    assertThat(status).as("%s %s", method, url)
                            .isIn(method == RequestMethod.GET ? List.of(401) : List.of(401, 403));
                    checked.add(method + " " + url);
                }
            }
        }
        assertThat(checked).hasSizeGreaterThan(40);
    }
}
