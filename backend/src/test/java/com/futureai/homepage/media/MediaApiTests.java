package com.futureai.homepage.media;

import static com.futureai.homepage.AdminSessionSupport.loggedIn;
import static com.futureai.homepage.AdminSessionSupport.withCsrf;
import static org.assertj.core.api.Assertions.assertThat;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.delete;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.multipart;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.patch;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import com.futureai.homepage.IntegrationTestSupport;
import com.jayway.jsonpath.JsonPath;
import java.awt.image.BufferedImage;
import java.io.ByteArrayInputStream;
import java.io.ByteArrayOutputStream;
import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.attribute.PosixFilePermissions;
import java.util.Arrays;
import javax.imageio.ImageIO;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.core.io.ClassPathResource;
import org.springframework.http.MediaType;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.mock.web.MockHttpSession;
import org.springframework.mock.web.MockMultipartFile;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.ResultActions;

class MediaApiTests extends IntegrationTestSupport {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private JdbcTemplate jdbc;

    private MockHttpSession session;

    @BeforeEach
    void login() throws Exception {
        session = loggedIn(mockMvc);
    }

    @Test
    void largeJpegIsResizedToMaxEdge() throws Exception {
        String body = upload(new MockMultipartFile("file", "photo.jpg", "image/jpeg", image(3000, 2000, "jpg")))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.width").value(2560))
                .andExpect(jsonPath("$.height").value(1707))
                .andExpect(jsonPath("$.contentType").value("image/jpeg"))
                .andExpect(jsonPath("$.originalFilename").value("photo.jpg"))
                .andExpect(jsonPath("$.inUse").value(false))
                .andReturn().getResponse().getContentAsString();

        String url = JsonPath.read(body, "$.url");
        assertThat(url).matches("/uploads/\\d{4}/\\d{2}/[0-9a-f-]{36}\\.jpg");
        // Nginx는 다른 사용자로 실행되므로 다른 사용자도 읽을 수 있어야 한다
        assertThat(PosixFilePermissions.toString(Files.getPosixFilePermissions(storedFile(url))))
                .isEqualTo("rw-r--r--");
        BufferedImage stored = ImageIO.read(storedFile(url).toFile());
        assertThat(stored.getWidth()).isEqualTo(2560);
    }

    @Test
    void smallPngKeepsSizeAndFormat() throws Exception {
        upload(new MockMultipartFile("file", "logo.png", "image/png", image(400, 200, "png")))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.width").value(400))
                .andExpect(jsonPath("$.height").value(200))
                .andExpect(jsonPath("$.contentType").value("image/png"));
    }

    @Test
    void jpegExifOrientationIsApplied() throws Exception {
        // 왼쪽 절반 빨강, 오른쪽 절반 파랑. Orientation 6(시계 방향 90도)이면 빨강이 위, 파랑이 아래로 간다.
        BufferedImage source = new BufferedImage(300, 100, BufferedImage.TYPE_INT_RGB);
        for (int x = 0; x < 300; x++) {
            for (int y = 0; y < 100; y++) {
                source.setRGB(x, y, x < 150 ? 0xFF0000 : 0x0000FF);
            }
        }
        ByteArrayOutputStream jpeg = new ByteArrayOutputStream();
        ImageIO.write(source, "jpg", jpeg);
        byte[] rotated = withExifOrientation(jpeg.toByteArray(), 6);

        String body = upload(new MockMultipartFile("file", "phone.jpg", "image/jpeg", rotated))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.width").value(100))
                .andExpect(jsonPath("$.height").value(300))
                .andReturn().getResponse().getContentAsString();

        BufferedImage stored = ImageIO.read(storedFile(JsonPath.read(body, "$.url")).toFile());
        int top = stored.getRGB(50, 20);
        int bottom = stored.getRGB(50, 280);
        assertThat((top >> 16) & 0xFF).as("위쪽은 빨강").isGreaterThan(200);
        assertThat(bottom & 0xFF).as("아래쪽은 파랑").isGreaterThan(200);
    }

    @Test
    void smallWebpIsStoredAsIs() throws Exception {
        byte[] data = new ClassPathResource("images/small.webp").getContentAsByteArray();
        String body = upload(new MockMultipartFile("file", "small.webp", "image/webp", data))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.contentType").value("image/webp"))
                .andExpect(jsonPath("$.width").value(400))
                .andReturn().getResponse().getContentAsString();
        assertThat(Files.readAllBytes(storedFile(JsonPath.read(body, "$.url")))).isEqualTo(data);
    }

    @Test
    void largeWebpIsResizedAndConverted() throws Exception {
        byte[] data = new ClassPathResource("images/large.webp").getContentAsByteArray();
        upload(new MockMultipartFile("file", "large.webp", "image/webp", data))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.contentType").value("image/jpeg"))
                .andExpect(jsonPath("$.width").value(2560))
                .andExpect(jsonPath("$.height").value(853));
    }

    @Test
    void fileDisguisedAsImageIsRejected() throws Exception {
        upload(new MockMultipartFile("file", "evil.jpg", "image/jpeg", "<script>alert(1)</script>".getBytes()))
                .andExpect(status().isUnsupportedMediaType());

        byte[] brokenJpeg = Arrays.copyOf(new byte[] {(byte) 0xFF, (byte) 0xD8, (byte) 0xFF, 0x00}, 64);
        upload(new MockMultipartFile("file", "broken.jpg", "image/jpeg", brokenJpeg))
                .andExpect(status().isUnsupportedMediaType());
    }

    @Test
    void fileOverTenMegabytesIsRejected() throws Exception {
        byte[] big = new byte[(int) MediaService.MAX_FILE_SIZE + 1];
        big[0] = (byte) 0xFF;
        big[1] = (byte) 0xD8;
        big[2] = (byte) 0xFF;
        upload(new MockMultipartFile("file", "big.jpg", "image/jpeg", big))
                .andExpect(status().isContentTooLarge());
    }

    @Test
    void uploadRequiresLoginAndCsrf() throws Exception {
        MockMultipartFile file = new MockMultipartFile("file", "a.png", "image/png", image(10, 10, "png"));
        mockMvc.perform(multipart("/api/admin/media").file(file)).andExpect(status().isForbidden());
        mockMvc.perform(multipart("/api/admin/media").file(file).session(session)).andExpect(status().isForbidden());
    }

    @Test
    void unusedImageCanBeDeletedAndFileIsRemoved() throws Exception {
        String body = upload(new MockMultipartFile("file", "a.png", "image/png", image(10, 10, "png")))
                .andReturn().getResponse().getContentAsString();
        Integer id = JsonPath.read(body, "$.id");
        Path file = storedFile(JsonPath.read(body, "$.url"));
        assertThat(file).exists();

        mockMvc.perform(withCsrf(mockMvc, session, delete("/api/admin/media/{id}", id)))
                .andExpect(status().isNoContent());

        assertThat(file).doesNotExist();
        assertThat(jdbc.queryForObject("SELECT count(*) FROM media_file WHERE id = ?", Integer.class, id)).isZero();
    }

    @Test
    void imageInUseCannotBeDeleted() throws Exception {
        String body = upload(new MockMultipartFile("file", "logo.png", "image/png", image(10, 10, "png")))
                .andReturn().getResponse().getContentAsString();
        Integer id = JsonPath.read(body, "$.id");
        jdbc.update("INSERT INTO partner (name_ko, logo_image_id) VALUES ('테스트 기관', ?)", id);
        try {
            mockMvc.perform(withCsrf(mockMvc, session, delete("/api/admin/media/{id}", id)))
                    .andExpect(status().isConflict());
            assertThat(storedFile(JsonPath.read(body, "$.url"))).exists();

            mockMvc.perform(get("/api/admin/media").param("size", "100").session(session))
                    .andExpect(status().isOk())
                    .andExpect(jsonPath("$.items[?(@.id == %d)].inUse".formatted(id)).value(true));
        } finally {
            jdbc.update("DELETE FROM partner WHERE logo_image_id = ?", id);
        }
    }

    @Test
    void altTextCanBeUpdated() throws Exception {
        String body = upload(new MockMultipartFile("file", "a.png", "image/png", image(10, 10, "png")))
                .andReturn().getResponse().getContentAsString();
        Integer id = JsonPath.read(body, "$.id");

        mockMvc.perform(withCsrf(mockMvc, session, patch("/api/admin/media/{id}", id))
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"alt\":{\"ko\":\"회사 로고\",\"en\":\"Company logo\"}}"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.alt.ko").value("회사 로고"))
                .andExpect(jsonPath("$.alt.en").value("Company logo"));
    }

    @Test
    void missingImageReturns404() throws Exception {
        mockMvc.perform(withCsrf(mockMvc, session, delete("/api/admin/media/{id}", 999_999)))
                .andExpect(status().isNotFound())
                .andExpect(jsonPath("$.status").value(404));
    }

    private ResultActions upload(MockMultipartFile file) throws Exception {
        return mockMvc.perform(withCsrf(mockMvc, session, multipart("/api/admin/media").file(file)));
    }

    private static Path storedFile(String url) {
        return UPLOAD_DIR.resolve(url.substring("/uploads/".length()));
    }

    private static byte[] image(int width, int height, String format) throws IOException {
        BufferedImage image = new BufferedImage(width, height,
                "png".equals(format) ? BufferedImage.TYPE_INT_ARGB : BufferedImage.TYPE_INT_RGB);
        ByteArrayOutputStream out = new ByteArrayOutputStream();
        ImageIO.write(image, format, out);
        return out.toByteArray();
    }

    /** JPEG 맨 앞(SOI 뒤)에 EXIF Orientation 태그 하나만 가진 APP1 세그먼트를 넣는다. */
    private static byte[] withExifOrientation(byte[] jpeg, int orientation) throws IOException {
        byte[] tiff = {
                'M', 'M', 0, 42, 0, 0, 0, 8,          // big-endian TIFF 헤더, 첫 IFD 위치 8
                0, 1,                                  // 항목 1개
                0x01, 0x12, 0, 3, 0, 0, 0, 1,          // 태그 0x0112(Orientation), SHORT, 1개
                0, (byte) orientation, 0, 0,           // 값
                0, 0, 0, 0                             // 다음 IFD 없음
        };
        byte[] header = {'E', 'x', 'i', 'f', 0, 0};
        int length = 2 + header.length + tiff.length;
        ByteArrayOutputStream out = new ByteArrayOutputStream();
        out.write(jpeg, 0, 2);
        out.write(new byte[] {(byte) 0xFF, (byte) 0xE1, (byte) (length >> 8), (byte) length});
        out.write(header);
        out.write(tiff);
        out.write(jpeg, 2, jpeg.length - 2);
        // 만든 파일이 여전히 읽히는지 확인
        assertThat(ImageIO.read(new ByteArrayInputStream(out.toByteArray()))).isNotNull();
        return out.toByteArray();
    }
}
