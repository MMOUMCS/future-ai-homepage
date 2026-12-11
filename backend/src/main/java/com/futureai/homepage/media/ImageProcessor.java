package com.futureai.homepage.media;

import com.futureai.homepage.common.error.ApiException;
import com.drew.imaging.ImageMetadataReader;
import com.drew.metadata.Metadata;
import com.drew.metadata.exif.ExifIFD0Directory;
import java.awt.Graphics2D;
import java.awt.RenderingHints;
import java.awt.geom.AffineTransform;
import java.awt.image.BufferedImage;
import java.io.ByteArrayInputStream;
import java.io.ByteArrayOutputStream;
import java.io.IOException;
import java.util.Iterator;
import javax.imageio.IIOImage;
import javax.imageio.ImageIO;
import javax.imageio.ImageReader;
import javax.imageio.ImageWriteParam;
import javax.imageio.ImageWriter;
import javax.imageio.stream.ImageInputStream;
import javax.imageio.stream.ImageOutputStream;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Component;

/**
 * 업로드 이미지 검사·리사이즈.
 * - JPEG·PNG: 항상 다시 인코딩한다 (위치정보 등 메타데이터 제거, 이미지로 위장한 파일 차단). 긴 변이 2560px를 넘으면 줄인다.
 * - WebP: 2560px 이하면 원본 그대로, 넘으면 줄여서 JPEG(투명 영역이 있으면 PNG)로 바꾼다. (Java가 WebP 저장을 지원하지 않음)
 * - GIF: 애니메이션이 깨지지 않도록 원본 그대로 저장한다.
 */
@Component
public class ImageProcessor {

    public static final int MAX_EDGE = 2560;
    /** 압축 폭탄 방지: 해석하기 전에 크기만 읽어 이 값을 넘으면 거부한다. */
    private static final long MAX_PIXELS = 50_000_000L;
    private static final float JPEG_QUALITY = 0.88f;

    public ProcessedImage process(byte[] data) {
        ImageType type = ImageType.detect(data).orElseThrow(() -> unsupported());
        int[] size = readSize(data);
        if ((long) size[0] * size[1] > MAX_PIXELS) {
            throw ApiException.badRequest("이미지 해상도가 너무 큽니다. (최대 5천만 화소)");
        }

        try {
            return switch (type) {
                case GIF -> new ProcessedImage(data, type, size[0], size[1]);
                case WEBP -> longEdge(size) <= MAX_EDGE
                        ? new ProcessedImage(data, type, size[0], size[1])
                        : encode(resize(decode(data)));
                case JPEG -> encodeAs(resize(applyExifOrientation(decode(data), data)), ImageType.JPEG);
                case PNG -> encodeAs(resize(decode(data)), ImageType.PNG);
            };
        } catch (IOException e) {
            throw unsupported();
        }
    }

    private static int longEdge(int[] size) {
        return Math.max(size[0], size[1]);
    }

    private static int[] readSize(byte[] data) {
        try (ImageInputStream input = ImageIO.createImageInputStream(new ByteArrayInputStream(data))) {
            Iterator<ImageReader> readers = ImageIO.getImageReaders(input);
            if (!readers.hasNext()) {
                throw unsupported();
            }
            ImageReader reader = readers.next();
            try {
                reader.setInput(input, true, true);
                return new int[] {reader.getWidth(0), reader.getHeight(0)};
            } finally {
                reader.dispose();
            }
        } catch (IOException e) {
            throw unsupported();
        }
    }

    private static BufferedImage decode(byte[] data) throws IOException {
        BufferedImage image = ImageIO.read(new ByteArrayInputStream(data));
        if (image == null) {
            throw unsupported();
        }
        return image;
    }

    /** 휴대폰 사진은 픽셀은 눕혀 두고 회전 정보만 EXIF에 적어 두는 경우가 많다. 다시 저장하면 정보가 사라지므로 미리 돌린다. */
    private static BufferedImage applyExifOrientation(BufferedImage image, byte[] data) {
        int orientation = 1;
        try {
            Metadata metadata = ImageMetadataReader.readMetadata(new ByteArrayInputStream(data));
            ExifIFD0Directory exif = metadata.getFirstDirectoryOfType(ExifIFD0Directory.class);
            if (exif != null && exif.containsTag(ExifIFD0Directory.TAG_ORIENTATION)) {
                orientation = exif.getInt(ExifIFD0Directory.TAG_ORIENTATION);
            }
        } catch (Exception e) {
            return image; // 메타데이터를 못 읽으면 회전 없이 진행
        }
        if (orientation <= 1 || orientation > 8) {
            return image;
        }
        int w = image.getWidth();
        int h = image.getHeight();
        AffineTransform t = new AffineTransform();
        switch (orientation) {
            case 2 -> { t.scale(-1, 1); t.translate(-w, 0); }
            case 3 -> { t.translate(w, h); t.rotate(Math.PI); }
            case 4 -> { t.scale(1, -1); t.translate(0, -h); }
            case 5 -> { t.rotate(-Math.PI / 2); t.scale(-1, 1); }
            case 6 -> { t.translate(h, 0); t.rotate(Math.PI / 2); }
            case 7 -> { t.scale(-1, 1); t.translate(-h, 0); t.translate(0, w); t.rotate(3 * Math.PI / 2); }
            case 8 -> { t.translate(0, w); t.rotate(3 * Math.PI / 2); }
            default -> { return image; }
        }
        boolean swap = orientation >= 5;
        BufferedImage target = new BufferedImage(swap ? h : w, swap ? w : h, safeType(image));
        Graphics2D g = target.createGraphics();
        try {
            g.setRenderingHint(RenderingHints.KEY_INTERPOLATION, RenderingHints.VALUE_INTERPOLATION_BICUBIC);
            g.drawImage(image, t, null);
        } finally {
            g.dispose();
        }
        return target;
    }

    /** 긴 변이 MAX_EDGE를 넘으면 비율을 유지해 줄인다. 크게 줄일 때는 반씩 나눠 줄여 화질을 지킨다. */
    static BufferedImage resize(BufferedImage image) {
        int w = image.getWidth();
        int h = image.getHeight();
        if (Math.max(w, h) <= MAX_EDGE) {
            return image;
        }
        double ratio = (double) MAX_EDGE / Math.max(w, h);
        int targetW = Math.max(1, (int) Math.round(w * ratio));
        int targetH = Math.max(1, (int) Math.round(h * ratio));

        BufferedImage current = image;
        int curW = w;
        int curH = h;
        do {
            curW = Math.max(targetW, curW / 2);
            curH = Math.max(targetH, curH / 2);
            BufferedImage next = new BufferedImage(curW, curH, safeType(image));
            Graphics2D g = next.createGraphics();
            try {
                g.setRenderingHint(RenderingHints.KEY_INTERPOLATION, RenderingHints.VALUE_INTERPOLATION_BICUBIC);
                g.setRenderingHint(RenderingHints.KEY_RENDERING, RenderingHints.VALUE_RENDER_QUALITY);
                g.drawImage(current, 0, 0, curW, curH, null);
            } finally {
                g.dispose();
            }
            current = next;
        } while (curW != targetW || curH != targetH);
        return current;
    }

    /** WebP를 줄인 경우: 투명 영역이 있으면 PNG, 없으면 JPEG */
    private static ProcessedImage encode(BufferedImage image) throws IOException {
        return encodeAs(image, image.getColorModel().hasAlpha() ? ImageType.PNG : ImageType.JPEG);
    }

    private static ProcessedImage encodeAs(BufferedImage image, ImageType type) throws IOException {
        ByteArrayOutputStream out = new ByteArrayOutputStream();
        if (type == ImageType.JPEG) {
            BufferedImage rgb = toRgb(image);
            ImageWriter writer = ImageIO.getImageWritersByFormatName("jpeg").next();
            try (ImageOutputStream output = ImageIO.createImageOutputStream(out)) {
                writer.setOutput(output);
                ImageWriteParam param = writer.getDefaultWriteParam();
                param.setCompressionMode(ImageWriteParam.MODE_EXPLICIT);
                param.setCompressionQuality(JPEG_QUALITY);
                writer.write(null, new IIOImage(rgb, null, null), param);
            } finally {
                writer.dispose();
            }
            return new ProcessedImage(out.toByteArray(), type, rgb.getWidth(), rgb.getHeight());
        }
        if (!ImageIO.write(image, "png", out)) {
            throw new IOException("PNG writer not available");
        }
        return new ProcessedImage(out.toByteArray(), type, image.getWidth(), image.getHeight());
    }

    private static BufferedImage toRgb(BufferedImage image) {
        if (image.getType() == BufferedImage.TYPE_INT_RGB) {
            return image;
        }
        BufferedImage rgb = new BufferedImage(image.getWidth(), image.getHeight(), BufferedImage.TYPE_INT_RGB);
        Graphics2D g = rgb.createGraphics();
        try {
            g.setColor(java.awt.Color.WHITE); // 투명 영역은 흰색으로
            g.fillRect(0, 0, image.getWidth(), image.getHeight());
            g.drawImage(image, 0, 0, null);
        } finally {
            g.dispose();
        }
        return rgb;
    }

    private static int safeType(BufferedImage image) {
        return image.getColorModel().hasAlpha() ? BufferedImage.TYPE_INT_ARGB : BufferedImage.TYPE_INT_RGB;
    }

    private static ApiException unsupported() {
        return new ApiException(HttpStatus.UNSUPPORTED_MEDIA_TYPE,
                "JPEG, PNG, GIF, WebP 이미지만 올릴 수 있습니다.");
    }

    public record ProcessedImage(byte[] data, ImageType type, int width, int height) {
    }
}
