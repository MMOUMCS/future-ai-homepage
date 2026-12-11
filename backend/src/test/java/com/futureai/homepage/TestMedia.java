package com.futureai.homepage;

import static com.futureai.homepage.AdminSessionSupport.withCsrf;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.multipart;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import com.jayway.jsonpath.JsonPath;
import java.awt.image.BufferedImage;
import java.io.ByteArrayOutputStream;
import javax.imageio.ImageIO;
import org.springframework.mock.web.MockHttpSession;
import org.springframework.mock.web.MockMultipartFile;
import org.springframework.test.web.servlet.MockMvc;

/** 테스트용 이미지 업로드 도우미. */
public final class TestMedia {

    private TestMedia() {
    }

    public record Uploaded(long id, String url) {
    }

    public static Uploaded uploadPng(MockMvc mockMvc, MockHttpSession session) throws Exception {
        BufferedImage image = new BufferedImage(20, 10, BufferedImage.TYPE_INT_RGB);
        ByteArrayOutputStream out = new ByteArrayOutputStream();
        ImageIO.write(image, "png", out);
        String body = mockMvc.perform(withCsrf(mockMvc, session, multipart("/api/admin/media")
                        .file(new MockMultipartFile("file", "test.png", "image/png", out.toByteArray()))))
                .andExpect(status().isCreated())
                .andReturn().getResponse().getContentAsString();
        return new Uploaded(((Number) JsonPath.read(body, "$.id")).longValue(), JsonPath.read(body, "$.url"));
    }
}
