package com.futureai.homepage.media;

import org.springframework.boot.context.properties.ConfigurationProperties;

/** app.upload.* 설정. */
@ConfigurationProperties("app.upload")
public record UploadProperties(String dir, boolean serveFromBackend) {

    public UploadProperties {
        if (dir == null || dir.isBlank()) {
            dir = "./uploads";
        }
    }
}
