package com.futureai.homepage.seo;

import com.futureai.homepage.common.i18n.LocalizedText;
import com.futureai.homepage.media.MediaFile;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.FetchType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.Table;
import java.time.Instant;

/** 화면별 SEO 값. 행은 V2 마이그레이션에서 화면 수만큼 미리 만든다(default 포함). */
@Entity
@Table(name = "seo_page")
public class SeoPage {

    @Id
    @Column(name = "page_key", length = 30)
    private String pageKey;

    @Column(name = "title_ko", nullable = false)
    private String titleKo;
    @Column(name = "title_en")
    private String titleEn;
    @Column(name = "description_ko", nullable = false)
    private String descriptionKo;
    @Column(name = "description_en")
    private String descriptionEn;
    @Column(name = "keywords_ko")
    private String keywordsKo;
    @Column(name = "keywords_en")
    private String keywordsEn;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "og_image_id")
    private MediaFile ogImage;

    @Column(name = "updated_at", nullable = false)
    private Instant updatedAt;

    protected SeoPage() {
    }

    public void update(LocalizedText title, LocalizedText description, LocalizedText keywords, MediaFile ogImage,
                       Instant now) {
        this.titleKo = title.ko();
        this.titleEn = title.en();
        this.descriptionKo = description.ko();
        this.descriptionEn = description.en();
        this.keywordsKo = keywords.ko().isEmpty() ? null : keywords.ko();
        this.keywordsEn = keywords.en();
        this.ogImage = ogImage;
        this.updatedAt = now;
    }

    public String getPageKey() {
        return pageKey;
    }

    public LocalizedText getTitle() {
        return new LocalizedText(titleKo, titleEn);
    }

    public LocalizedText getDescription() {
        return new LocalizedText(descriptionKo, descriptionEn);
    }

    public LocalizedText getKeywords() {
        return new LocalizedText(keywordsKo == null ? "" : keywordsKo, keywordsEn);
    }

    public MediaFile getOgImage() {
        return ogImage;
    }

    public Instant getUpdatedAt() {
        return updatedAt;
    }
}
