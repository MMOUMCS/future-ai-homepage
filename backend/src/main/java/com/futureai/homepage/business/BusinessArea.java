package com.futureai.homepage.business;

import com.futureai.homepage.common.i18n.LocalizedText;
import com.futureai.homepage.media.MediaFile;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.FetchType;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.Table;
import java.time.Instant;
import org.hibernate.annotations.ColumnTransformer;

@Entity
@Table(name = "business_area")
public class BusinessArea {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, length = 50)
    private String slug;

    @Column(name = "name_ko", nullable = false)
    private String nameKo;
    @Column(name = "name_en")
    private String nameEn;
    @Column(name = "eyebrow_ko", nullable = false)
    private String eyebrowKo;
    @Column(name = "eyebrow_en")
    private String eyebrowEn;
    @Column(name = "title_ko", nullable = false)
    private String titleKo;
    @Column(name = "title_en")
    private String titleEn;
    @Column(name = "lead_ko", nullable = false)
    private String leadKo;
    @Column(name = "lead_en")
    private String leadEn;
    @Column(name = "overview_ko", nullable = false)
    private String overviewKo;
    @Column(name = "overview_en")
    private String overviewEn;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "banner_image_id")
    private MediaFile bannerImage;

    /** 이 영역 화면 맨 위 사진 (없으면 사업영역 공통 상단 사진) */
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "hero_image_id")
    private MediaFile heroImage;

    @Column(nullable = false, columnDefinition = "jsonb")
    @ColumnTransformer(write = "?::jsonb")
    private String content;

    @Column(name = "sort_order", nullable = false)
    private int sortOrder;

    @Column(name = "is_visible", nullable = false)
    private boolean visible;

    @Column(name = "created_at", nullable = false, updatable = false)
    private Instant createdAt;

    @Column(name = "updated_at", nullable = false)
    private Instant updatedAt;

    protected BusinessArea() {
    }

    public BusinessArea(int sortOrder, Instant now) {
        this.sortOrder = sortOrder;
        this.createdAt = now;
    }

    public record Values(String slug, LocalizedText name, LocalizedText eyebrow, LocalizedText title,
                         LocalizedText lead, LocalizedText overview, MediaFile bannerImage, MediaFile heroImage, String content,
                         boolean visible) {
    }

    public void update(Values v, Instant now) {
        this.slug = v.slug();
        this.nameKo = v.name().ko();
        this.nameEn = v.name().en();
        this.eyebrowKo = v.eyebrow().ko();
        this.eyebrowEn = v.eyebrow().en();
        this.titleKo = v.title().ko();
        this.titleEn = v.title().en();
        this.leadKo = v.lead().ko();
        this.leadEn = v.lead().en();
        this.overviewKo = v.overview().ko();
        this.overviewEn = v.overview().en();
        this.bannerImage = v.bannerImage();
        this.heroImage = v.heroImage();
        this.content = v.content();
        this.visible = v.visible();
        this.updatedAt = now;
    }

    public void changeSortOrder(int sortOrder) {
        this.sortOrder = sortOrder;
    }

    public Long getId() {
        return id;
    }

    public String getSlug() {
        return slug;
    }

    public LocalizedText getName() {
        return new LocalizedText(nameKo, nameEn);
    }

    public LocalizedText getEyebrow() {
        return new LocalizedText(eyebrowKo, eyebrowEn);
    }

    public LocalizedText getTitle() {
        return new LocalizedText(titleKo, titleEn);
    }

    public LocalizedText getLead() {
        return new LocalizedText(leadKo, leadEn);
    }

    public LocalizedText getOverview() {
        return new LocalizedText(overviewKo, overviewEn);
    }

    public MediaFile getBannerImage() {
        return bannerImage;
    }

    public MediaFile getHeroImage() {
        return heroImage;
    }

    public String getContent() {
        return content;
    }

    public int getSortOrder() {
        return sortOrder;
    }

    public boolean isVisible() {
        return visible;
    }

    public Instant getCreatedAt() {
        return createdAt;
    }

    public Instant getUpdatedAt() {
        return updatedAt;
    }
}
