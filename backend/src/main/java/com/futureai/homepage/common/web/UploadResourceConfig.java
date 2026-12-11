package com.futureai.homepage.common.web;

import com.futureai.homepage.media.UploadProperties;
import java.nio.file.Path;
import org.springframework.boot.autoconfigure.condition.ConditionalOnBooleanProperty;
import org.springframework.context.annotation.Configuration;
import org.springframework.web.servlet.config.annotation.ResourceHandlerRegistry;
import org.springframework.web.servlet.config.annotation.WebMvcConfigurer;

/**
 * 로컬 개발(npm run dev + bootRun)에서만 백엔드가 /uploads/** 를 직접 제공한다.
 * Docker·운영 환경에서는 Nginx가 업로드 볼륨을 읽기 전용으로 제공하므로 꺼 둔다.
 */
@Configuration
@ConditionalOnBooleanProperty("app.upload.serve-from-backend")
public class UploadResourceConfig implements WebMvcConfigurer {

    private final UploadProperties properties;

    public UploadResourceConfig(UploadProperties properties) {
        this.properties = properties;
    }

    @Override
    public void addResourceHandlers(ResourceHandlerRegistry registry) {
        String location = Path.of(properties.dir()).toAbsolutePath().normalize().toUri().toString();
        registry.addResourceHandler("/uploads/**").addResourceLocations(location);
    }
}
