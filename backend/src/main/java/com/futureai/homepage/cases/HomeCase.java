package com.futureai.homepage.cases;

import com.futureai.homepage.common.i18n.LocalizedText;
import com.futureai.homepage.media.MediaFile;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.FetchType;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.Table;
import java.time.Instant;

/** 메인 화면 구축사례 카드. 구축사례 화면(ProjectCase)과 따로 관리한다. */
@Entity
@Table(name = "home_case")
public class HomeCase {

    public enum Kind {
        /** 대표 프로젝트 */
        FEATURED,
        /** 실제 프로젝트로 증명하는 기술력 (흐르는 카드) */
        MAJOR
    }

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, updatable = false, length = 20)
    private Kind kind;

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

    @Column(nullable = false, length = 30)
    private String icon;

    @Column(nullable = false, length = 20)
    private String scene;

    private Short progress;

    @Column(name = "sort_order", nullable = false)
    private int sortOrder;

    @Column(name = "is_visible", nullable = false)
    private boolean visible;

    @Column(name = "created_at", nullable = false, updatable = false)
    private Instant createdAt;

    @Column(name = "updated_at", nullable = false)
    private Instant updatedAt;

    protected HomeCase() {
    }

    public HomeCase(Kind kind, int sortOrder, Instant now) {
        this.kind = kind;
        this.sortOrder = sortOrder;
        this.createdAt = now;
    }

    public record Values(LocalizedText client, LocalizedText title, LocalizedText summary, LocalizedText period,
                         LocalizedText field, MediaFile image, String icon, String scene, Integer progress,
                         boolean visible) {
    }

    public void update(Values v, Instant now) {
        this.clientKo = v.client().ko();
        this.clientEn = v.client().en();
        this.titleKo = v.title().ko();
        this.titleEn = v.title().en();
        this.summaryKo = v.summary().ko();
        this.summaryEn = v.summary().en();
        this.periodKo = v.period().ko();
        this.periodEn = v.period().en();
        this.fieldKo = v.field().ko();
        this.fieldEn = v.field().en();
        this.image = v.image();
        this.icon = v.icon();
        this.scene = v.scene();
        this.progress = v.progress() == null ? null : v.progress().shortValue();
        this.visible = v.visible();
        this.updatedAt = now;
    }

    public void changeSortOrder(int sortOrder) {
        this.sortOrder = sortOrder;
    }

    public Long getId() {
        return id;
    }

    public Kind getKind() {
        return kind;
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

    public LocalizedText getPeriod() {
        return new LocalizedText(periodKo, periodEn);
    }

    public LocalizedText getField() {
        return new LocalizedText(fieldKo, fieldEn);
    }

    public MediaFile getImage() {
        return image;
    }

    public String getIcon() {
        return icon;
    }

    public String getScene() {
        return scene;
    }

    public Integer getProgress() {
        return progress == null ? null : progress.intValue();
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
