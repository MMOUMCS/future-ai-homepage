package com.futureai.homepage.common.content;

import com.fasterxml.jackson.annotation.JsonInclude;
import java.util.List;

/**
 * JSONB 콘텐츠(화면 섹션, 솔루션·사업영역 상세 항목)의 구조 정의.
 * 서버는 이 정의로 입력을 검사·정리하고(ContentValidator), 관리자 화면은 같은 정의를 받아 입력 칸을 그린다.
 *
 * @param kind     칸 종류
 * @param key      JSON 키 (목록의 항목 정의에서는 null)
 * @param label    관리자 화면에 보이는 이름
 * @param max      문자열 최대 길이 (LT, TEXT)
 * @param multiline 여러 줄 입력 칸 여부
 * @param required ko 값(문자열은 값) 필수 여부
 * @param options  ICON 에서 고를 수 있는 값
 * @param fields   OBJECT 의 하위 칸
 * @param item     LIST 의 항목 정의
 * @param maxItems LIST 최대 개수
 * @param help     관리자 화면 안내 문구
 */
@JsonInclude(JsonInclude.Include.NON_DEFAULT)
public record ContentSchema(Kind kind, String key, String label, int max, boolean multiline, boolean required,
                            List<String> options, List<ContentSchema> fields, ContentSchema item, int maxItems,
                            String help) {

    public enum Kind {
        /** 한/영 문구 {"ko","en"} */
        LT,
        /** 한/영 구분 없는 짧은 문자열 (숫자 값, 영문 태그 등) */
        TEXT,
        /** 내부 경로(/로 시작) 또는 https:// 주소 */
        LINK,
        /** 이미지 id (media_file.id). 키는 imageId 또는 xxxImageId */
        IMAGE,
        /** 정해진 이름 중 하나 */
        ICON,
        OBJECT,
        LIST
    }

    public static final int LINK_MAX = 500;

    public static ContentSchema root(ContentSchema... fields) {
        return new ContentSchema(Kind.OBJECT, null, null, 0, false, false, null, List.of(fields), null, 0, null);
    }

    public static ContentSchema lt(String key, String label, int max) {
        return new ContentSchema(Kind.LT, key, label, max, false, false, null, null, null, 0, null);
    }

    /** 여러 줄 한/영 문구 */
    public static ContentSchema ltArea(String key, String label, int max) {
        return new ContentSchema(Kind.LT, key, label, max, true, false, null, null, null, 0, null);
    }

    public static ContentSchema text(String key, String label, int max) {
        return new ContentSchema(Kind.TEXT, key, label, max, false, false, null, null, null, 0, null);
    }

    public static ContentSchema link(String key, String label) {
        return new ContentSchema(Kind.LINK, key, label, LINK_MAX, false, false, null, null, null, 0, null);
    }

    public static ContentSchema image(String key, String label) {
        return new ContentSchema(Kind.IMAGE, key, label, 0, false, false, null, null, null, 0, null);
    }

    public static ContentSchema icon(String key, String label, List<String> options) {
        return new ContentSchema(Kind.ICON, key, label, 0, false, false, options, null, null, 0, null);
    }

    public static ContentSchema object(String key, String label, ContentSchema... fields) {
        return new ContentSchema(Kind.OBJECT, key, label, 0, false, false, null, List.of(fields), null, 0, null);
    }

    /** 객체 목록 */
    public static ContentSchema list(String key, String label, int maxItems, ContentSchema... fields) {
        ContentSchema item = new ContentSchema(Kind.OBJECT, null, null, 0, false, false, null, List.of(fields), null, 0,
                null);
        return new ContentSchema(Kind.LIST, key, label, 0, false, false, null, null, item, maxItems, null);
    }

    /** 한/영 문구 목록 */
    public static ContentSchema ltList(String key, String label, int maxItems, int max) {
        ContentSchema item = new ContentSchema(Kind.LT, null, null, max, false, true, null, null, null, 0, null);
        return new ContentSchema(Kind.LIST, key, label, 0, false, false, null, null, item, maxItems, null);
    }

    public ContentSchema withRequired() {
        return new ContentSchema(kind, key, label, max, multiline, true, options, fields, item, maxItems, help);
    }

    public ContentSchema withHelp(String text) {
        return new ContentSchema(kind, key, label, max, multiline, required, options, fields, item, maxItems, text);
    }
}
