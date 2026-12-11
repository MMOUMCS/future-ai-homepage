package com.futureai.homepage.common.content;

import com.futureai.homepage.common.content.ContentSchema.Kind;
import com.futureai.homepage.common.error.ApiException;
import com.futureai.homepage.common.error.FieldErrorItem;
import java.util.ArrayList;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.regex.Pattern;
import org.springframework.http.HttpStatus;
import tools.jackson.databind.JsonNode;
import tools.jackson.databind.node.ArrayNode;
import tools.jackson.databind.node.JsonNodeFactory;
import tools.jackson.databind.node.ObjectNode;

/**
 * ContentSchema 로 JSON 입력을 검사하고 정리한다.
 * - 정의에 없는 키는 버린다. 문자열은 앞뒤 공백을 지우고 제어문자(줄바꿈 제외)를 없앤다.
 * - 빈 문구·빈 객체는 결과에서 빠지고, 목록은 비어 있어도 [] 로 남는다.
 * - HTML은 해석하지 않는다(화면은 글자로만 그린다). 링크는 / 또는 https:// 만 허용한다.
 */
public final class ContentValidator {

    private static final JsonNodeFactory NODES = JsonNodeFactory.instance;
    private static final Pattern LINK = Pattern.compile("^(/(?![/\\\\])|https://)[^\\s<>\"]*$");
    private static final Pattern CONTROL = Pattern.compile("[\\p{Cntrl}&&[^\\n]]");

    /** 정리된 내용과, 쓰인 이미지 id → 입력 경로. */
    public record Result(ObjectNode content, Map<Long, String> images) {
    }

    private final List<FieldErrorItem> errors = new ArrayList<>();
    private final Map<Long, String> images = new LinkedHashMap<>();

    private ContentValidator() {
    }

    /**
     * @param prefix 오류 경로 앞에 붙일 이름 (예: "content"). 없으면 "".
     * @throws ApiException 400, errors[{field, message}]
     */
    public static Result validate(ContentSchema root, JsonNode input, String prefix) {
        ContentValidator v = new ContentValidator();
        JsonNode value = v.object(root, input, prefix, true);
        if (!v.errors.isEmpty()) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "입력값을 확인해 주세요.").with("errors", v.errors);
        }
        return new Result(value == null ? NODES.objectNode() : (ObjectNode) value, v.images);
    }

    private JsonNode value(ContentSchema s, JsonNode in, String path) {
        if (in == null || in.isNull() || in.isMissingNode()) {
            if (s.required()) {
                error(path, "내용을 입력해 주세요.");
            }
            return s.kind() == Kind.LIST ? NODES.arrayNode() : null;
        }
        return switch (s.kind()) {
            case LT -> lt(s, in, path);
            case TEXT -> text(s, in, path);
            case LINK -> link(in, path);
            case IMAGE -> image(in, path);
            case ICON -> icon(s, in, path);
            case OBJECT -> object(s, in, path, false);
            case LIST -> list(s, in, path);
        };
    }

    private JsonNode object(ContentSchema s, JsonNode in, String path, boolean keepEmpty) {
        if (in == null || in.isNull() || in.isMissingNode()) {
            in = NODES.objectNode();
        }
        if (!in.isObject()) {
            error(path, "형식이 올바르지 않습니다.");
            return null;
        }
        ObjectNode out = NODES.objectNode();
        boolean empty = true;
        for (ContentSchema f : s.fields()) {
            JsonNode v = value(f, in.get(f.key()), join(path, f.key()));
            if (v != null) {
                out.set(f.key(), v);
                empty &= v.isArray() && v.isEmpty();
            }
        }
        return empty && !keepEmpty ? null : out;
    }

    private JsonNode list(ContentSchema s, JsonNode in, String path) {
        ArrayNode out = NODES.arrayNode();
        if (!in.isArray()) {
            error(path, "형식이 올바르지 않습니다.");
            return out;
        }
        if (s.maxItems() > 0 && in.size() > s.maxItems()) {
            error(path, "최대 " + s.maxItems() + "개까지 입력할 수 있습니다.");
            return out;
        }
        for (int i = 0; i < in.size(); i++) {
            String itemPath = path + "[" + i + "]";
            ContentSchema item = s.item();
            // 목록 항목은 비어 있어도 자리를 지킨다 (화면의 순서별 기본 그림과 맞추기 위해)
            JsonNode v = item.kind() == Kind.OBJECT ? object(item, in.get(i), itemPath, true)
                    : value(item, in.get(i), itemPath);
            if (v != null) {
                out.add(v);
            }
        }
        return out;
    }

    private JsonNode lt(ContentSchema s, JsonNode in, String path) {
        String ko;
        String en;
        if (in.isString()) {
            ko = clean(in.stringValue());
            en = "";
        } else if (in.isObject()) {
            ko = clean(string(in.get("ko"), path + ".ko"));
            en = clean(string(in.get("en"), path + ".en"));
        } else {
            error(path, "형식이 올바르지 않습니다.");
            return null;
        }
        if (ko.isEmpty()) {
            if (!en.isEmpty()) {
                error(path + ".ko", "국문을 먼저 입력해 주세요.");
            } else if (s.required()) {
                error(path + ".ko", "내용을 입력해 주세요.");
            }
            return null;
        }
        if (ko.length() > s.max()) {
            error(path + ".ko", s.max() + "자 이하로 입력해 주세요.");
        }
        if (en.length() > s.max()) {
            error(path + ".en", s.max() + "자 이하로 입력해 주세요.");
        }
        ObjectNode out = NODES.objectNode().put("ko", ko);
        if (!en.isEmpty()) {
            out.put("en", en);
        }
        return out;
    }

    private JsonNode text(ContentSchema s, JsonNode in, String path) {
        String v = clean(in.isNumber() ? in.asString() : string(in, path)).replace('\n', ' ');
        if (v.isEmpty()) {
            if (s.required()) {
                error(path, "내용을 입력해 주세요.");
            }
            return null;
        }
        if (v.length() > s.max()) {
            error(path, s.max() + "자 이하로 입력해 주세요.");
        }
        return NODES.stringNode(v);
    }

    private JsonNode link(JsonNode in, String path) {
        String v = clean(string(in, path));
        if (v.isEmpty()) {
            return null;
        }
        if (v.length() > ContentSchema.LINK_MAX || !LINK.matcher(v).matches()) {
            error(path, "링크는 /로 시작하는 사이트 안 주소나 https:// 주소만 쓸 수 있습니다.");
        }
        return NODES.stringNode(v);
    }

    private JsonNode image(JsonNode in, String path) {
        if (!in.isIntegralNumber() || in.asLong() <= 0) {
            error(path, "이미지 값이 올바르지 않습니다.");
            return null;
        }
        images.putIfAbsent(in.asLong(), path);
        return NODES.numberNode(in.asLong());
    }

    private JsonNode icon(ContentSchema s, JsonNode in, String path) {
        String v = clean(string(in, path));
        if (v.isEmpty()) {
            if (s.required()) {
                error(path, "아이콘을 골라 주세요.");
            }
            return null;
        }
        if (!s.options().contains(v)) {
            error(path, "정해진 아이콘 중에서 골라 주세요.");
        }
        return NODES.stringNode(v);
    }

    private String string(JsonNode in, String path) {
        if (in == null || in.isNull() || in.isMissingNode()) {
            return "";
        }
        if (!in.isString()) {
            error(path, "형식이 올바르지 않습니다.");
            return "";
        }
        return in.stringValue();
    }

    private static String clean(String s) {
        return CONTROL.matcher(s.replace("\r\n", "\n")).replaceAll("").strip();
    }

    private static String join(String path, String key) {
        return path.isEmpty() ? key : path + "." + key;
    }

    private void error(String path, String message) {
        errors.add(new FieldErrorItem(path, message));
    }
}
