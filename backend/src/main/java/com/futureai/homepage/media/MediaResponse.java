package com.futureai.homepage.media;

import com.futureai.homepage.common.i18n.LocalizedText;
import java.time.Instant;

public record MediaResponse(Long id, String url, Integer width, Integer height, LocalizedText alt,
                            String originalFilename, String contentType, long sizeBytes, boolean inUse,
                            Instant createdAt) {

    static MediaResponse from(MediaFile file, boolean inUse) {
        return new MediaResponse(file.getId(), file.getUrl(), file.getWidth(), file.getHeight(),
                new LocalizedText(file.getAltKo() == null ? "" : file.getAltKo(), file.getAltEn()),
                file.getOriginalFilename(), file.getContentType(), file.getSizeBytes(), inUse,
                file.getCreatedAt());
    }
}
