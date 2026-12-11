package com.futureai.homepage.solution;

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
@Table(name = "solution")
public class Solution {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, length = 50)
    private String slug;

    @Column(nullable = false, length = 50)
    private String name;

    @Column(name = "group_code", nullable = false, length = 20)
    private String groupCode;

    @Column(name = "function_ko", nullable = false)
    private String functionKo;
    @Column(name = "function_en")
    private String functionEn;
    @Column(name = "background_ko", nullable = false)
    private String backgroundKo;
    @Column(name = "background_en")
    private String backgroundEn;
    @Column(name = "output_ko", nullable = false)
    private String outputKo;
    @Column(name = "output_en")
    private String outputEn;
    @Column(name = "performance_ko", nullable = false)
    private String performanceKo;
    @Column(name = "performance_en")
    private String performanceEn;

    @Column(nullable = false, columnDefinition = "jsonb")
    @ColumnTransformer(write = "?::jsonb")
    private String content;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "image_id")
    private MediaFile image;

    @Column(name = "sort_order", nullable = false)
    private int sortOrder;

    @Column(name = "is_visible", nullable = false)
    private boolean visible;

    @Column(name = "created_at", nullable = false, updatable = false)
    private Instant createdAt;

    @Column(name = "updated_at", nullable = false)
    private Instant updatedAt;

    protected Solution() {
    }

    public Solution(int sortOrder, Instant now) {
        this.sortOrder = sortOrder;
        this.createdAt = now;
    }

    public record Values(String slug, String name, String groupCode, LocalizedText function,
                         LocalizedText background, LocalizedText output, LocalizedText performance, String content,
                         MediaFile image, boolean visible) {
    }

    public void update(Values v, Instant now) {
        this.slug = v.slug();
        this.name = v.name();
        this.groupCode = v.groupCode();
        this.functionKo = v.function().ko();
        this.functionEn = v.function().en();
        this.backgroundKo = v.background().ko();
        this.backgroundEn = v.background().en();
        this.outputKo = v.output().ko();
        this.outputEn = v.output().en();
        this.performanceKo = v.performance().ko();
        this.performanceEn = v.performance().en();
        this.content = v.content();
        this.image = v.image();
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

    public String getName() {
        return name;
    }

    public String getGroupCode() {
        return groupCode;
    }

    public LocalizedText getFunction() {
        return new LocalizedText(functionKo, functionEn);
    }

    public LocalizedText getBackground() {
        return new LocalizedText(backgroundKo, backgroundEn);
    }

    public LocalizedText getOutput() {
        return new LocalizedText(outputKo, outputEn);
    }

    public LocalizedText getPerformance() {
        return new LocalizedText(performanceKo, performanceEn);
    }

    public String getContent() {
        return content;
    }

    public MediaFile getImage() {
        return image;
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
