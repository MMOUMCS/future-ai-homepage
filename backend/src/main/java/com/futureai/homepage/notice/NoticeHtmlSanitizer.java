package com.futureai.homepage.notice;

import java.util.LinkedHashSet;
import java.util.Set;
import java.util.regex.Matcher;
import java.util.regex.Pattern;
import org.owasp.html.HtmlPolicyBuilder;
import org.owasp.html.PolicyFactory;
import org.springframework.stereotype.Component;

/**
 * 공지 본문 HTML을 허용 목록 방식으로 정화한다 (docs/decisions/0003 5절).
 * 허용하지 않은 태그는 글자만 남기고, script·style·iframe은 내용까지 지운다. on* 속성과 인라인 style은 모두 지운다.
 */
@Component
public class NoticeHtmlSanitizer {

    /** 업로드 이미지 주소: /uploads/yyyy/MM/{UUID}.{확장자} */
    static final Pattern UPLOAD_SRC = Pattern.compile(
            "^/uploads/(\\d{4}/\\d{2}/[0-9a-f-]{36}\\.(?:jpg|png|webp|gif))$");
    private static final Pattern HREF = Pattern.compile("^(?:https?://|mailto:|/(?!/))[^\\s]*$", Pattern.CASE_INSENSITIVE);
    private static final Pattern NUMBER = Pattern.compile("^\\d{1,4}$");
    private static final Pattern IMG_SRC_IN_HTML = Pattern.compile("<img[^>]*\\ssrc=\"/uploads/([^\"]+)\"");

    private static final PolicyFactory POLICY = new HtmlPolicyBuilder()
            .allowElements("p", "br", "strong", "b", "em", "i", "u", "s", "h2", "h3", "h4", "ul", "ol", "li",
                    "blockquote", "a", "img", "table", "thead", "tbody", "tr", "th", "td", "hr")
            .allowUrlProtocols("http", "https", "mailto")
            .allowAttributes("href").matching(HREF).onElements("a")
            .allowAttributes("target").matching(Pattern.compile("^_blank$")).onElements("a")
            .requireRelsOnLinks("noopener", "noreferrer")
            .allowAttributes("src").matching(UPLOAD_SRC).onElements("img")
            .allowAttributes("alt").onElements("img")
            .allowAttributes("width", "height").matching(NUMBER).onElements("img")
            .toFactory();

    public String sanitize(String html) {
        if (html == null || html.isBlank()) {
            return "";
        }
        // src가 허용되지 않아 지워진 img는 빈 태그로 남으므로 함께 지운다
        return POLICY.sanitize(html).replaceAll("<img(?![^>]*\\ssrc=)[^>]*>", "").strip();
    }

    /** 정화된 본문에 들어 있는 업로드 이미지의 storage key. */
    public Set<String> uploadKeys(String sanitizedHtml) {
        Set<String> keys = new LinkedHashSet<>();
        if (sanitizedHtml == null) {
            return keys;
        }
        Matcher matcher = IMG_SRC_IN_HTML.matcher(sanitizedHtml);
        while (matcher.find()) {
            keys.add(matcher.group(1));
        }
        return keys;
    }

    /** 태그를 뺀 글자가 있는지 (이미지만 있는 본문도 내용으로 본다). */
    public boolean hasContent(String sanitizedHtml) {
        if (sanitizedHtml.contains("<img")) {
            return true;
        }
        String text = sanitizedHtml.replaceAll("<[^>]*>", "").replace("&nbsp;", "").replace("&#160;", "")
                .replace('\u00A0', ' ');
        return !text.isBlank();
    }
}
