package com.futureai.homepage.common.error;

import com.futureai.homepage.common.i18n.LocalizedText;
import com.futureai.homepage.common.text.Texts;
import java.util.ArrayList;
import java.util.List;
import org.springframework.http.HttpStatus;

/**
 * 폼 값을 정리하면서 오류를 모은다. 마지막에 throwIfAny()로 400(errors[])을 던진다.
 * 한/영 문구는 ko 앞뒤 공백 제거, en은 비면 null.
 */
public final class FormErrors {

    private final List<FieldErrorItem> errors = new ArrayList<>();

    public LocalizedText lt(String field, LocalizedText value, int max, boolean required) {
        String ko = value == null ? "" : Texts.trimToEmpty(value.ko());
        String en = value == null ? null : Texts.blankToNull(value.en());
        if (ko.isEmpty()) {
            if (required) {
                add(field + ".ko", "내용을 입력해 주세요.");
            } else if (en != null) {
                add(field + ".ko", "국문을 먼저 입력해 주세요.");
            }
        }
        if (ko.length() > max) {
            add(field + ".ko", max + "자 이하로 입력해 주세요.");
        }
        if (en != null && en.length() > max) {
            add(field + ".en", max + "자 이하로 입력해 주세요.");
        }
        return new LocalizedText(ko, en);
    }

    public String text(String field, String value, int max, boolean required) {
        String v = Texts.trimToEmpty(value);
        if (v.isEmpty() && required) {
            add(field, "내용을 입력해 주세요.");
        }
        if (v.length() > max) {
            add(field, max + "자 이하로 입력해 주세요.");
        }
        return v;
    }

    public void add(String field, String message) {
        errors.add(new FieldErrorItem(field, message));
    }

    public void throwIfAny() {
        if (!errors.isEmpty()) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "입력값을 확인해 주세요.").with("errors", List.copyOf(errors));
        }
    }
}
