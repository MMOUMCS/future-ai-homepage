package com.futureai.homepage;

import java.io.IOException;
import java.io.UncheckedIOException;
import java.nio.file.Files;
import java.nio.file.Path;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.testcontainers.service.connection.ServiceConnection;
import org.springframework.context.annotation.Import;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.test.context.DynamicPropertyRegistry;
import org.springframework.test.context.DynamicPropertySource;
import org.testcontainers.postgresql.PostgreSQLContainer;

/**
 * 통합 테스트 공통 설정. 모든 테스트 클래스가 PostgreSQL 컨테이너 하나와 Spring 컨텍스트 하나를 함께 쓴다.
 * Docker가 실행 중이어야 한다.
 */
@SpringBootTest(properties = {
        "app.admin.initial-username=" + IntegrationTestSupport.ADMIN_USERNAME,
        "app.admin.initial-password=" + IntegrationTestSupport.ADMIN_PASSWORD,
        "app.inquiry.mail-from=noreply@test.local"
})
@Import(TestMailConfig.class)
@AutoConfigureMockMvc
public abstract class IntegrationTestSupport {

    public static final String ADMIN_USERNAME = "admin";
    public static final String ADMIN_PASSWORD = "Initial-Pass-2026!";

    @ServiceConnection
    static final PostgreSQLContainer POSTGRES = new PostgreSQLContainer("postgres:17-alpine");

    public static final Path UPLOAD_DIR;

    static {
        POSTGRES.start();
        try {
            UPLOAD_DIR = Files.createTempDirectory("futureai-test-uploads");
        } catch (IOException e) {
            throw new UncheckedIOException(e);
        }
    }

    @DynamicPropertySource
    static void uploadDir(DynamicPropertyRegistry registry) {
        registry.add("app.upload.dir", UPLOAD_DIR::toString);
    }
}
