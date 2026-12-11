package com.futureai.homepage.company;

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
@Table(name = "company_history")
public class CompanyHistory {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false)
    private short year;

    @Column(name = "title_ko", nullable = false, length = 100)
    private String titleKo;

    @Column(name = "title_en", length = 100)
    private String titleEn;

    /** [{"ko","en"}] JSON 문자열 */
    @Column(nullable = false, columnDefinition = "jsonb")
    @ColumnTransformer(write = "?::jsonb")
    private String items;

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

    protected CompanyHistory() {
    }

    public CompanyHistory(Instant now) {
        this.createdAt = now;
    }

    public void update(int year, LocalizedText title, String itemsJson, MediaFile image, int sortOrder,
                       boolean visible, Instant now) {
        this.year = (short) year;
        this.titleKo = title.ko();
        this.titleEn = title.en();
        this.items = itemsJson;
        this.image = image;
        this.sortOrder = sortOrder;
        this.visible = visible;
        this.updatedAt = now;
    }

    public Long getId() {
        return id;
    }

    public int getYear() {
        return year;
    }

    public LocalizedText getTitle() {
        return new LocalizedText(titleKo, titleEn);
    }

    public String getItems() {
        return items;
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
