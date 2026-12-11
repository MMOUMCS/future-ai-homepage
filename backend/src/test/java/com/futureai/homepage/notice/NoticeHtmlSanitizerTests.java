package com.futureai.homepage.notice;

import static org.assertj.core.api.Assertions.assertThat;

import org.junit.jupiter.api.Test;

class NoticeHtmlSanitizerTests {

    private static final String UPLOAD = "/uploads/2026/12/0f8fad5b-d9cb-469f-a165-70867728950e.png";
    private final NoticeHtmlSanitizer sanitizer = new NoticeHtmlSanitizer();

    @Test
    void keepsAllowedFormatting() {
        String html = "<h2>제목</h2><p><strong>굵게</strong> <em>기울임</em> <u>밑줄</u> <s>취소</s></p>"
                + "<ul><li>하나</li></ul><ol><li>둘</li></ol><blockquote>인용</blockquote><hr />"
                + "<table><thead><tr><th>머리</th></tr></thead><tbody><tr><td>칸</td></tr></tbody></table>";
        assertThat(sanitizer.sanitize(html)).isEqualTo(html);
    }

    @Test
    void removesScriptsEventHandlersAndStyles() {
        String result = sanitizer.sanitize("<p style=\"color:red\" onclick=\"alert(1)\">안녕</p>"
                + "<script>alert(1)</script><style>p{}</style><iframe src=\"https://x\"></iframe>");
        assertThat(result).isEqualTo("<p>안녕</p>");
    }

    @Test
    void allowsOnlySafeLinks() {
        assertThat(sanitizer.sanitize("<a href=\"javascript:alert(1)\">x</a>")).isEqualTo("x");
        assertThat(sanitizer.sanitize("<a href=\"//evil.example\">x</a>")).isEqualTo("x");
        assertThat(sanitizer.sanitize("<a href=\"/notice\">x</a>")).startsWith("<a href=\"/notice\"");
        assertThat(sanitizer.sanitize("<a href=\"mailto:a@b.c\">x</a>")).startsWith("<a href=\"mailto:a&#64;b.c\"");
    }

    @Test
    void newTabLinksGetNoopener() {
        assertThat(sanitizer.sanitize("<a href=\"https://example.com\" target=\"_blank\">x</a>"))
                .contains("target=\"_blank\"")
                .contains("rel=\"noopener noreferrer\"");
    }

    @Test
    void allowsOnlyUploadedImages() {
        assertThat(sanitizer.sanitize("<img src=\"https://evil.example/a.png\" onerror=\"alert(1)\">")).isEmpty();
        assertThat(sanitizer.sanitize("<img src=\"/uploads/../../etc/passwd\">")).isEmpty();
        String kept = sanitizer.sanitize("<p><img src=\"" + UPLOAD + "\" alt=\"사진\" width=\"300\" style=\"x\"></p>");
        assertThat(kept).isEqualTo("<p><img src=\"" + UPLOAD + "\" alt=\"사진\" width=\"300\" /></p>");
        assertThat(sanitizer.uploadKeys(kept)).containsExactly(UPLOAD.substring("/uploads/".length()));
    }

    @Test
    void detectsEmptyBody() {
        assertThat(sanitizer.hasContent(sanitizer.sanitize("<p> </p><p>&nbsp;</p>"))).isFalse();
        assertThat(sanitizer.hasContent(sanitizer.sanitize("<script>x</script>"))).isFalse();
        assertThat(sanitizer.hasContent(sanitizer.sanitize("<p><img src=\"" + UPLOAD + "\"></p>"))).isTrue();
    }
}
