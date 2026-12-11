package com.futureai.homepage.notice;

import static com.futureai.homepage.AdminSessionSupport.loggedIn;
import static com.futureai.homepage.AdminSessionSupport.withCsrf;
import static org.assertj.core.api.Assertions.assertThat;
import static org.hamcrest.Matchers.not;
import static org.hamcrest.Matchers.hasItem;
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

class NoticeApiTests extends IntegrationTestSupport {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private JdbcTemplate jdbc;

    private MockHttpSession session;

    @BeforeEach
    void setUp() throws Exception {
        jdbc.update("DELETE FROM media_usage WHERE owner_type = 'NOTICE'");
        jdbc.update("DELETE FROM notice");
        session = loggedIn(mockMvc);
    }

    @Test
    void adminApiRequiresLogin() throws Exception {
        mockMvc.perform(get("/api/admin/notices")).andExpect(status().isUnauthorized());
        // 로그인했어도 CSRF 토큰이 없으면 거부
        mockMvc.perform(post("/api/admin/notices").session(session).contentType(MediaType.APPLICATION_JSON)
                .content(form("제목", "<p>본문</p>", true, null))).andExpect(status().isForbidden());
    }

    @Test
    void createSanitizesBodyAndFillsDefaults() throws Exception {
        create(form("공지 <b>제목</b>", "<p onclick=\"x()\">본문</p><script>alert(1)</script>", true, null))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.title.ko").value("공지 <b>제목</b>"))
                .andExpect(jsonPath("$.title.en").doesNotExist())
                .andExpect(jsonPath("$.bodyHtml.ko").value("<p>본문</p>"))
                .andExpect(jsonPath("$.authorName").value("관리자"))
                .andExpect(jsonPath("$.pinned").value(false))
                .andExpect(jsonPath("$.viewCount").value(0))
                .andExpect(jsonPath("$.publishedAt").exists());
    }

    @Test
    void rejectsMissingTitleAndEmptyBody() throws Exception {
        create(form("", "<p>본문</p>", true, null)).andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.errors[*].field", hasItem("title.ko")));
        create(form("제목", "<script>x</script><p> </p>", true, null)).andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.errors[*].field", hasItem("bodyHtml.ko")));
    }

    @Test
    void publicListShowsOnlyPublishedPastNotices() throws Exception {
        long visible = id(create(form("공개 글", "<p>a</p>", true, null)));
        id(create(form("비공개 글", "<p>a</p>", false, null)));
        long future = id(create(form("예약 글", "<p>a</p>", true, Instant.now().plus(1, ChronoUnit.DAYS))));

        mockMvc.perform(get("/api/public/notices"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.totalElements").value(1))
                .andExpect(jsonPath("$.items[0].id").value(visible))
                .andExpect(jsonPath("$.items[0].title.en").value("공개 글"))
                .andExpect(jsonPath("$.items[0].bodyHtml").doesNotExist());
        mockMvc.perform(get("/api/public/notices/" + future)).andExpect(status().isNotFound());
        // 관리자 목록에는 모두 보인다
        mockMvc.perform(get("/api/admin/notices").session(session))
                .andExpect(jsonPath("$.totalElements").value(3));
    }

    @Test
    void publicListSearchesTitleAndPinsFirst() throws Exception {
        Instant base = Instant.parse("2026-01-01T00:00:00Z");
        id(create(form("오래된 고정 글", "<p>a</p>", true, base, true)));
        id(create(form("최신 일반 글", "<p>a</p>", true, base.plus(5, ChronoUnit.DAYS), false)));
        id(create(form("100% 할인_안내", "<p>a</p>", true, base.plus(1, ChronoUnit.DAYS), false)));

        mockMvc.perform(get("/api/public/notices"))
                .andExpect(jsonPath("$.items[0].title.ko").value("오래된 고정 글"))
                .andExpect(jsonPath("$.items[1].title.ko").value("최신 일반 글"));
        mockMvc.perform(get("/api/public/notices").param("q", "최신"))
                .andExpect(jsonPath("$.totalElements").value(1));
        // LIKE 특수문자는 글자 그대로 검색한다
        mockMvc.perform(get("/api/public/notices").param("q", "%"))
                .andExpect(jsonPath("$.totalElements").value(1));
        mockMvc.perform(get("/api/public/notices").param("q", "_"))
                .andExpect(jsonPath("$.totalElements").value(1));
    }

    @Test
    void publicDetailCountsViewsAndLinksNeighbours() throws Exception {
        Instant base = Instant.parse("2026-01-01T00:00:00Z");
        long oldest = id(create(form("첫 글", "<p>1</p>", true, base)));
        long middle = id(create(form("둘째 글", "<p>2</p>", true, base.plus(1, ChronoUnit.DAYS))));
        long newest = id(create(form("셋째 글", "<p>3</p>", true, base.plus(2, ChronoUnit.DAYS))));

        mockMvc.perform(get("/api/public/notices/" + middle))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.bodyHtml.ko").value("<p>2</p>"))
                .andExpect(jsonPath("$.bodyHtml.en").value("<p>2</p>"))
                .andExpect(jsonPath("$.viewCount").value(1))
                .andExpect(jsonPath("$.prev.id").value(oldest))
                .andExpect(jsonPath("$.next.id").value(newest));
        mockMvc.perform(get("/api/public/notices/" + middle)).andExpect(jsonPath("$.viewCount").value(2));
        mockMvc.perform(get("/api/public/notices/" + newest)).andExpect(jsonPath("$.next").doesNotExist());
    }

    @Test
    void updateAndDelete() throws Exception {
        long id = id(create(form("제목", "<p>본문</p>", true, null)));
        mockMvc.perform(withCsrf(mockMvc, session, put("/api/admin/notices/" + id))
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(form("바뀐 제목", "<p>바뀐 본문</p>", false, null)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.title.ko").value("바뀐 제목"))
                .andExpect(jsonPath("$.published").value(false));
        mockMvc.perform(withCsrf(mockMvc, session, delete("/api/admin/notices/" + id)))
                .andExpect(status().isNoContent());
        mockMvc.perform(get("/api/admin/notices/" + id).session(session)).andExpect(status().isNotFound());
    }

    @Test
    void imagesInBodyAreProtectedFromDeletion() throws Exception {
        TestMedia.Uploaded image = TestMedia.uploadPng(mockMvc, session);
        long id = id(create(form("이미지 공지", "<p><img src=\"" + image.url() + "\" alt=\"사진\"></p>", true, null)));

        mockMvc.perform(withCsrf(mockMvc, session, delete("/api/admin/media/" + image.id())))
                .andExpect(status().isConflict());

        // 본문에서 이미지를 빼면 다시 지울 수 있다
        mockMvc.perform(withCsrf(mockMvc, session, put("/api/admin/notices/" + id))
                .contentType(MediaType.APPLICATION_JSON).content(form("이미지 공지", "<p>글만</p>", true, null)))
                .andExpect(status().isOk());
        assertThat(jdbc.queryForObject("SELECT count(*) FROM media_usage WHERE owner_type = 'NOTICE'", Integer.class))
                .isZero();
        mockMvc.perform(withCsrf(mockMvc, session, delete("/api/admin/media/" + image.id())))
                .andExpect(status().isNoContent());
    }

    @Test
    void adminListOmitsBody() throws Exception {
        create(form("제목", "<p>본문</p>", true, null));
        mockMvc.perform(get("/api/admin/notices").session(session))
                .andExpect(jsonPath("$.items[0].bodyHtml").doesNotExist())
                .andExpect(jsonPath("$.items[0].title.ko", not("")));
    }

    private ResultActions create(String json) throws Exception {
        return mockMvc.perform(withCsrf(mockMvc, session, post("/api/admin/notices"))
                .contentType(MediaType.APPLICATION_JSON).content(json));
    }

    private static long id(ResultActions result) throws Exception {
        String body = result.andExpect(status().isCreated()).andReturn().getResponse().getContentAsString();
        return ((Number) JsonPath.read(body, "$.id")).longValue();
    }

    private static String form(String title, String body, boolean published, Instant publishedAt) {
        return form(title, body, published, publishedAt, false);
    }

    private static String form(String title, String body, boolean published, Instant publishedAt, boolean pinned) {
        return """
                {"title":{"ko":%s},"bodyHtml":{"ko":%s},"published":%s,"pinned":%s,"publishedAt":%s}
                """.formatted(json(title), json(body), published, pinned,
                publishedAt == null ? "null" : json(publishedAt.toString()));
    }

    private static String json(String value) {
        return "\"" + value.replace("\\", "\\\\").replace("\"", "\\\"") + "\"";
    }
}
