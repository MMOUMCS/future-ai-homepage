package com.futureai.homepage.media;

import static org.assertj.core.api.Assertions.assertThat;

import org.junit.jupiter.api.Test;

class MediaServiceUnitTests {

    @Test
    void cleanFilenameDropsPathParts() {
        assertThat(MediaService.cleanFilename("../../etc/passwd")).isEqualTo("passwd");
        assertThat(MediaService.cleanFilename("C:\\Users\\me\\사진.jpg")).isEqualTo("사진.jpg");
        assertThat(MediaService.cleanFilename(null)).isEqualTo("image");
        assertThat(MediaService.cleanFilename("  ")).isEqualTo("image");
    }

    @Test
    void detectsImageTypeFromSignature() {
        assertThat(ImageType.detect(new byte[] {(byte) 0xFF, (byte) 0xD8, (byte) 0xFF, 0})).contains(ImageType.JPEG);
        assertThat(ImageType.detect("GIF89a".getBytes())).contains(ImageType.GIF);
        assertThat(ImageType.detect("<svg></svg>".getBytes())).isEmpty();
    }
}
