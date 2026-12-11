package com.futureai.homepage.media;

import com.futureai.homepage.common.error.FormErrors;
import org.springframework.stereotype.Component;

/** 폼에서 받은 이미지 id를 확인한다. 없는 id면 그 칸의 오류로 모은다. */
@Component
public class MediaLookup {

    private final MediaFileRepository repository;

    public MediaLookup(MediaFileRepository repository) {
        this.repository = repository;
    }

    /** id가 null이면 null. 없는 이미지면 errors에 추가하고 null. */
    public MediaFile optional(Long id, String field, FormErrors errors) {
        if (id == null) {
            return null;
        }
        MediaFile file = repository.findById(id).orElse(null);
        if (file == null) {
            errors.add(field, "선택한 이미지를 찾을 수 없습니다.");
        }
        return file;
    }
}
