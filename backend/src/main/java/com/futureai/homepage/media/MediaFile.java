package com.futureai.homepage.media;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import java.time.Instant;

/** 업로드 이미지 메타데이터. 실제 파일은 업로드 볼륨의 storageKey 경로에 있다. */
@Entity
@Table(name = "media_file")
public class MediaFile {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "storage_key", nullable = false, unique = true, length = 200)
    private String storageKey;

    @Column(name = "original_filename", nullable = false, length = 255)
    private String originalFilename;

    @Column(name = "content_type", nullable = false, length = 50)
    private String contentType;

    @Column(name = "size_bytes", nullable = false)
    private long sizeBytes;

    private Integer width;

    private Integer height;

    @Column(name = "alt_ko", length = 200)
    private String altKo;

    @Column(name = "alt_en", length = 200)
    private String altEn;

    @Column(name = "created_at", nullable = false, updatable = false)
    private Instant createdAt;

    protected MediaFile() {
    }

    public MediaFile(String storageKey, String originalFilename, String contentType, long sizeBytes,
                     int width, int height, String altKo, String altEn, Instant now) {
        this.storageKey = storageKey;
        this.originalFilename = originalFilename;
        this.contentType = contentType;
        this.sizeBytes = sizeBytes;
        this.width = width;
        this.height = height;
        this.altKo = altKo;
        this.altEn = altEn;
        this.createdAt = now;
    }

    public void changeAlt(String altKo, String altEn) {
        this.altKo = altKo;
        this.altEn = altEn;
    }

    /** 브라우저에서 쓰는 주소. Nginx가 업로드 볼륨을 /uploads/로 제공한다. */
    public String getUrl() {
        return "/uploads/" + storageKey;
    }

    public Long getId() {
        return id;
    }

    public String getStorageKey() {
        return storageKey;
    }

    public String getOriginalFilename() {
        return originalFilename;
    }

    public String getContentType() {
        return contentType;
    }

    public long getSizeBytes() {
        return sizeBytes;
    }

    public Integer getWidth() {
        return width;
    }

    public Integer getHeight() {
        return height;
    }

    public String getAltKo() {
        return altKo;
    }

    public String getAltEn() {
        return altEn;
    }

    public Instant getCreatedAt() {
        return createdAt;
    }
}
