package com.futureai.homepage.media;

import com.futureai.homepage.common.i18n.LocalizedText;

/** 콘텐츠 응답에 넣는 이미지 정보 (OpenAPI Image). */
public record ImageRef(Long id, String url, Integer width, Integer height, LocalizedText alt) {

    /** 관리자 응답용: 저장된 값 그대로. */
    public static ImageRef of(MediaFile file) {
        if (file == null) {
            return null;
        }
        return new ImageRef(file.getId(), file.getUrl(), file.getWidth(), file.getHeight(),
                new LocalizedText(file.getAltKo() == null ? "" : file.getAltKo(), file.getAltEn()));
    }

    /** 공개 응답용: en이 비면 ko로 채운다. */
    public static ImageRef publicOf(MediaFile file) {
        ImageRef ref = of(file);
        return ref == null ? null : new ImageRef(ref.id, ref.url, ref.width, ref.height, ref.alt.withFallback());
    }
}
