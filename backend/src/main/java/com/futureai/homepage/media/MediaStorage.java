package com.futureai.homepage.media;

import java.io.IOException;
import java.io.UncheckedIOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.StandardCopyOption;
import java.nio.file.attribute.PosixFilePermissions;
import java.time.Clock;
import java.time.ZoneOffset;
import java.time.ZonedDateTime;
import java.util.UUID;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Component;

/**
 * 업로드 볼륨에 파일을 쓰고 지운다. 저장 경로(storage key)는 서버가 만든다: yyyy/MM/{UUID}.{확장자}
 * 사용자가 보낸 파일 이름은 경로에 쓰지 않는다.
 */
@Component
public class MediaStorage {

    private static final Logger log = LoggerFactory.getLogger(MediaStorage.class);

    private final Path root;
    private final Clock clock;

    public MediaStorage(UploadProperties properties, Clock clock) {
        this.root = Path.of(properties.dir()).toAbsolutePath().normalize();
        this.clock = clock;
    }

    public String save(byte[] data, String extension) {
        ZonedDateTime now = ZonedDateTime.now(clock.withZone(ZoneOffset.UTC));
        String key = "%04d/%02d/%s.%s".formatted(now.getYear(), now.getMonthValue(), UUID.randomUUID(), extension);
        Path target = resolve(key);
        try {
            Files.createDirectories(target.getParent());
            // 임시 파일에 다 쓴 뒤 옮겨서, 쓰는 도중의 파일이 Nginx로 제공되지 않게 한다
            Path temp = Files.createTempFile(target.getParent(), ".upload-", ".tmp");
            try {
                Files.write(temp, data);
                // 임시 파일은 소유자만 읽을 수 있게(600) 만들어지므로, Nginx(다른 사용자)가 읽도록 644로 바꾼다
                setReadableByOthers(temp);
                Files.move(temp, target, StandardCopyOption.ATOMIC_MOVE);
            } finally {
                Files.deleteIfExists(temp);
            }
        } catch (IOException e) {
            throw new UncheckedIOException("이미지 파일 저장 실패", e);
        }
        return key;
    }

    private static void setReadableByOthers(Path file) throws IOException {
        if (file.getFileSystem().supportedFileAttributeViews().contains("posix")) {
            Files.setPosixFilePermissions(file, PosixFilePermissions.fromString("rw-r--r--"));
        }
    }

    /** 파일 삭제. 실패해도 DB 처리는 이미 끝났으므로 로그만 남긴다 (남은 파일은 백업 점검 때 정리). */
    public void delete(String key) {
        try {
            Files.deleteIfExists(resolve(key));
        } catch (IOException | IllegalArgumentException e) {
            log.warn("이미지 파일 삭제 실패: {}", key, e);
        }
    }

    public boolean exists(String key) {
        return Files.exists(resolve(key));
    }

    private Path resolve(String key) {
        Path path = root.resolve(key).normalize();
        if (!path.startsWith(root)) {
            throw new IllegalArgumentException("Invalid storage key: " + key);
        }
        return path;
    }
}
