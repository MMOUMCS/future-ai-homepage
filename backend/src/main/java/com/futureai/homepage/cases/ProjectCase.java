package com.futureai.homepage.cases;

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

/** 구축사례 화면의 사업실적 한 건. 메인 화면 카드는 HomeCase로 따로 관리한다. */
@Entity
@Table(name = "project_case")
public class ProjectCase {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "category_code", nullable = false, length = 20)
    private String categoryCode;

    @Column(nullable = false)
    private short year;

    @Column(name = "client_ko", nullable = false)
    private String clientKo;
    @Column(name = "client_en")
    private String clientEn;
    @Column(name = "title_ko", nullable = false)
    private String titleKo;
    @Column(name = "title_en")
    private String titleEn;
    @Column(name = "summary_ko", nullable = false)
    private String summaryKo;
    @Column(name = "summary_en")
    private String summaryEn;
    @Column(name = "description_ko", nullable = false)
    private String descriptionKo;
    @Column(name = "description_en")
    private String descriptionEn;
    @Column(name = "period_ko", nullable = false)
    private String periodKo;
    @Column(name = "period_en")
    private String periodEn;
    @Column(name = "field_ko", nullable = false)
    private String fieldKo;
    @Column(name = "field_en")
    private String fieldEn;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "image_id")
    private MediaFile image;

    @Column(name = "is_major", nullable = false)
    private boolean major;

    @Column(name = "sort_order", nullable = false)
    private int sortOrder;

    @Column(name = "is_visible", nullable = false)
    private boolean visible;

    @Column(name = "created_at", nullable = false, updatable = false)
    private Instant createdAt;

    @Column(name = "updated_at", nullable = false)
    private Instant updatedAt;

    protected ProjectCase() {
    }

    public ProjectCase(Instant now) {
        this.createdAt = now;
    }

    public record Values(String categoryCode, int year, LocalizedText client, LocalizedText title,
                         LocalizedText summary, LocalizedText description, LocalizedText period,
                         LocalizedText field, MediaFile image, boolean major, int sortOrder, boolean visible) {
    }

    public void update(Values v, Instant now) {
        this.categoryCode = v.categoryCode();
        this.year = (short) v.year();
        this.clientKo = v.client().ko();
        this.clientEn = v.client().en();
        this.titleKo = v.title().ko();
        this.titleEn = v.title().en();
        this.summaryKo = v.summary().ko();
        this.summaryEn = v.summary().en();
        this.descriptionKo = v.description().ko();
        this.descriptionEn = v.description().en();
        this.periodKo = v.period().ko();
        this.periodEn = v.period().en();
        this.fieldKo = v.field().ko();
        this.fieldEn = v.field().en();
        this.image = v.image();
        this.major = v.major();
        this.sortOrder = v.sortOrder();
        this.visible = v.visible();
        this.updatedAt = now;
    }

    public Long getId() {
        return id;
    }

    public String getCategoryCode() {
        return categoryCode;
    }

    public int getYear() {
        return year;
    }

    public LocalizedText getClient() {
        return new LocalizedText(clientKo, clientEn);
    }

    public LocalizedText getTitle() {
        return new LocalizedText(titleKo, titleEn);
    }

    public LocalizedText getSummary() {
        return new LocalizedText(summaryKo, summaryEn);
    }

    public LocalizedText getDescription() {
        return new LocalizedText(descriptionKo, descriptionEn);
    }

    public LocalizedText getPeriod() {
        return new LocalizedText(periodKo, periodEn);
    }

    public LocalizedText getField() {
        return new LocalizedText(fieldKo, fieldEn);
    }

    public MediaFile getImage() {
        return image;
    }

    public boolean isMajor() {
        return major;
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
