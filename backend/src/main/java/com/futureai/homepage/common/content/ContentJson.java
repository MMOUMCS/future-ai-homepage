package com.futureai.homepage.common.content;

import com.futureai.homepage.common.error.ApiException;
import com.futureai.homepage.common.error.FieldErrorItem;
import com.futureai.homepage.media.ImageRef;
import com.futureai.homepage.media.MediaFile;
import com.futureai.homepage.media.MediaFileRepository;
import java.util.ArrayList;
import java.util.HashSet;
import java.util.List;
import java.util.Map;
import java.util.Set;
import java.util.function.Function;
import java.util.stream.Collectors;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Component;
import tools.jackson.databind.JsonNode;
import tools.jackson.databind.json.JsonMapper;
import tools.jackson.databind.node.ObjectNode;

/**
 * JSONB 콘텐츠를 읽고 쓰는 도우미.
 * 저장 형식은 이미지를 id(imageId, xxxImageId)로만 갖고, 응답할 때 이미지 정보(image, xxxImage)를 붙인다.
 * 공개 응답은 id 키를 빼고, 한/영 문구의 빈 영문을 국문으로 채운다.
 */
@Component
public class ContentJson {

    private final JsonMapper jsonMapper;
    private final MediaFileRepository mediaRepository;

    public ContentJson(JsonMapper jsonMapper, MediaFileRepository mediaRepository) {
        this.jsonMapper = jsonMapper;
        this.mediaRepository = mediaRepository;
    }

    public ObjectNode parse(String json) {
        JsonNode node = jsonMapper.readTree(json == null || json.isBlank() ? "{}" : json);
        return node.isObject() ? (ObjectNode) node : jsonMapper.createObjectNode();
    }

    public String write(JsonNode node) {
        return jsonMapper.writeValueAsString(node);
    }

    /** 검사 결과의 이미지가 모두 있는지 확인한다. 없으면 400. */
    public void requireImages(Map<Long, String> images) {
        if (images.isEmpty()) {
            return;
        }
        Set<Long> found = new HashSet<>();
        mediaRepository.findAllById(images.keySet()).forEach(m -> found.add(m.getId()));
        List<FieldErrorItem> errors = new ArrayList<>();
        images.forEach((id, path) -> {
            if (!found.contains(id)) {
                errors.add(new FieldErrorItem(path, "선택한 이미지를 찾을 수 없습니다."));
            }
        });
        if (!errors.isEmpty()) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "입력값을 확인해 주세요.").with("errors", errors);
        }
    }

    /** 관리자 응답: id는 그대로 두고 이미지 정보를 붙인다. */
    public List<ObjectNode> forAdmin(List<String> contents) {
        return render(contents, false);
    }

    public ObjectNode forAdmin(String content) {
        return forAdmin(List.of(content)).getFirst();
    }

    /** 공개 응답: id 대신 이미지 정보, 빈 영문은 국문으로. */
    public List<ObjectNode> forPublic(List<String> contents) {
        return render(contents, true);
    }

    public ObjectNode forPublic(String content) {
        return forPublic(List.of(content)).getFirst();
    }

    private List<ObjectNode> render(List<String> contents, boolean publicView) {
        List<ObjectNode> nodes = contents.stream().map(this::parse).toList();
        Set<Long> ids = new HashSet<>();
        nodes.forEach(n -> collectImageIds(n, ids));
        Map<Long, MediaFile> media = ids.isEmpty() ? Map.of()
                : mediaRepository.findAllById(ids).stream().collect(Collectors.toMap(MediaFile::getId, Function.identity()));
        nodes.forEach(n -> attach(n, media, publicView));
        return nodes;
    }

    static boolean isImageKey(String key) {
        return key.equals("imageId") || key.endsWith("ImageId");
    }

    private static void collectImageIds(JsonNode node, Set<Long> ids) {
        if (node.isObject()) {
            node.properties().forEach(e -> {
                if (isImageKey(e.getKey()) && e.getValue().isIntegralNumber()) {
                    ids.add(e.getValue().asLong());
                } else {
                    collectImageIds(e.getValue(), ids);
                }
            });
        } else if (node.isArray()) {
            node.forEach(child -> collectImageIds(child, ids));
        }
    }

    private void attach(JsonNode node, Map<Long, MediaFile> media, boolean publicView) {
        if (node.isArray()) {
            node.forEach(child -> attach(child, media, publicView));
            return;
        }
        if (!node.isObject()) {
            return;
        }
        ObjectNode obj = (ObjectNode) node;
        if (publicView && isLocalizedText(obj)) {
            JsonNode en = obj.get("en");
            if (en == null || !en.isString() || en.stringValue().isBlank()) {
                obj.put("en", obj.get("ko").stringValue());
            }
            return;
        }
        for (String key : new ArrayList<>(obj.propertyNames())) {
            JsonNode value = obj.get(key);
            if (isImageKey(key)) {
                MediaFile file = value.isIntegralNumber() ? media.get(value.asLong()) : null;
                ImageRef ref = publicView ? ImageRef.publicOf(file) : ImageRef.of(file);
                obj.set(key.substring(0, key.length() - 2), ref == null ? obj.nullNode() : jsonMapper.valueToTree(ref));
                if (publicView) {
                    obj.remove(key);
                }
            } else {
                attach(value, media, publicView);
            }
        }
    }

    private static boolean isLocalizedText(ObjectNode obj) {
        if (!obj.has("ko") || !obj.get("ko").isString()) {
            return false;
        }
        for (String name : obj.propertyNames()) {
            if (!name.equals("ko") && !name.equals("en")) {
                return false;
            }
        }
        return true;
    }
}
