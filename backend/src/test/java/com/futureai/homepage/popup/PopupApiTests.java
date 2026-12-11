package com.futureai.homepage.popup;

import static com.futureai.homepage.AdminSessionSupport.loggedIn;
import static com.futureai.homepage.AdminSessionSupport.withCsrf;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.delete;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import com.futureai.homepage.IntegrationTestSupport;
import com.futureai.homepage.TestMedia;
import com.jayway.jsonpath.JsonPath;
import java.time.Instant;
import java.time.temporal.ChronoUnit;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.MediaType;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.mock.web.MockHttpSession;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.ResultActions;

class PopupApiTests extends IntegrationTestSupport {

    private static final Instant PAST = Instant.now().minus(1, ChronoUnit.DAYS);
    private static final Instant FUTURE = Instant.now().plus(1, ChronoUnit.DAYS);

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private JdbcTemplate jdbc;

    private MockHttpSession session;
    private TestMedia.Uploaded image;

    @BeforeEach
    void setUp() throws Exception {
        jdbc.update("DELETE FROM popup");
        session = loggedIn(mockMvc);
        image = TestMedia.uploadPng(mockMvc, session);
    }

    @Test
    void publicListShowsOnlyActivePopupsInPeriod() throws Exception {
        long shown = id(create(form("노출", image.id(), null, PAST, null, true)));
        create(form("꺼짐", image.id(), null, PAST, null, false));
        create(form("예약", image.id(), null, FUTURE, null, true));
        create(form("종료", image.id(), null, PAST.minus(2, ChronoUnit.DAYS), PAST, true));

        mockMvc.perform(get("/api/public/popups"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.length()").value(1))
                .andExpect(jsonPath("$[0].id").value(shown))
                .andExpect(jsonPath("$[0].image.url").value(image.url()))
                // 영문 이미지가 없으면 국문 이미지, 영문 대체 텍스트가 없으면 국문
                .andExpect(jsonPath("$[0].imageEn.url").value(image.url()))
                .andExpect(jsonPath("$[0].alt.en").value("대체 텍스트"))
                .andExpect(jsonPath("$[0].title").doesNotExist());
        mockMvc.perform(get("/api/admin/popups").session(session)).andExpect(jsonPath("$.length()").value(4));
    }

    @Test
    void validatesPeriodImageAndLink() throws Exception {
        create(form("기간 오류", image.id(), null, PAST, PAST.minusSeconds(1), true))
                .andExpect(status().isBadRequest()).andExpect(jsonPath("$.errors[0].field").value("endsAt"));
        create(form("이미지 없음", 999_999L, null, PAST, null, true))
                .andExpect(status().isBadRequest()).andExpect(jsonPath("$.errors[0].field").value("imageId"));
        create(form("링크 오류", image.id(), "javascript:alert(1)", PAST, null, true))
                .andExpect(status().isBadRequest()).andExpect(jsonPath("$.errors[0].field").value("linkUrl"));
    }

    @Test
    void imageInUseCannotBeDeleted() throws Exception {
        long id = id(create(form("팝업", image.id(), null, PAST, null, true)));
        mockMvc.perform(withCsrf(mockMvc, session, delete("/api/admin/media/" + image.id())))
                .andExpect(status().isConflict());
        mockMvc.perform(withCsrf(mockMvc, session, delete("/api/admin/popups/" + id)))
                .andExpect(status().isNoContent());
        mockMvc.perform(withCsrf(mockMvc, session, delete("/api/admin/media/" + image.id())))
                .andExpect(status().isNoContent());
    }

    @Test
    void reorderAndUpdate() throws Exception {
        long first = id(create(form("첫째", image.id(), null, PAST, null, true)));
        long second = id(create(form("둘째", image.id(), "/notice", PAST, null, true)));

        mockMvc.perform(withCsrf(mockMvc, session, put("/api/admin/popups/order"))
                        .contentType(MediaType.APPLICATION_JSON).content("{\"ids\":[%d,%d]}".formatted(second, first)))
                .andExpect(status().isNoContent());
        mockMvc.perform(get("/api/public/popups"))
                .andExpect(jsonPath("$[0].id").value(second))
                .andExpect(jsonPath("$[0].linkUrl").value("/notice"));

        // 일부 id만 보내면 거부 (다른 사람이 동시에 추가·삭제한 경우)
        mockMvc.perform(withCsrf(mockMvc, session, put("/api/admin/popups/order"))
                        .contentType(MediaType.APPLICATION_JSON).content("{\"ids\":[%d]}".formatted(first)))
                .andExpect(status().isConflict());

        mockMvc.perform(withCsrf(mockMvc, session, put("/api/admin/popups/" + first))
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(form("첫째 수정", image.id(), null, PAST, null, false)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.title").value("첫째 수정"))
                .andExpect(jsonPath("$.active").value(false))
                .andExpect(jsonPath("$.sortOrder").value(2));
    }

    private ResultActions create(String json) throws Exception {
        return mockMvc.perform(withCsrf(mockMvc, session, post("/api/admin/popups"))
                .contentType(MediaType.APPLICATION_JSON).content(json));
    }

    private static long id(ResultActions result) throws Exception {
        String body = result.andExpect(status().isCreated()).andReturn().getResponse().getContentAsString();
        return ((Number) JsonPath.read(body, "$.id")).longValue();
    }

    private static String form(String title, long imageId, String link, Instant startsAt, Instant endsAt,
                               boolean active) {
        return """
                {"title":"%s","imageId":%d,"alt":{"ko":"대체 텍스트"},"linkUrl":%s,"openInNewTab":false,
                 "startsAt":"%s","endsAt":%s,"active":%s}
                """.formatted(title, imageId, link == null ? "null" : "\"" + link + "\"", startsAt,
                endsAt == null ? "null" : "\"" + endsAt + "\"", active);
    }
}
