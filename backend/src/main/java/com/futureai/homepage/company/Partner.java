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

@Entity
@Table(name = "partner")
public class Partner {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "name_ko", nullable = false, length = 100)
    private String nameKo;

    @Column(name = "name_en", length = 100)
    private String nameEn;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "logo_image_id")
    private MediaFile logo;

    @Column(nullable = false, length = 30)
    private String icon;

    @Column(name = "sort_order", nullable = false)
    private int sortOrder;

    @Column(name = "is_visible", nullable = false)
    private boolean visible;

    @Column(name = "created_at", nullable = false, updatable = false)
    private Instant createdAt;

    @Column(name = "updated_at", nullable = false)
    private Instant updatedAt;

    protected Partner() {
    }

    public Partner(int sortOrder, Instant now) {
        this.sortOrder = sortOrder;
        this.createdAt = now;
    }

    public void update(LocalizedText name, MediaFile logo, String icon, boolean visible, Instant now) {
        this.nameKo = name.ko();
        this.nameEn = name.en();
        this.logo = logo;
        this.icon = icon;
        this.visible = visible;
        this.updatedAt = now;
    }

    public void changeSortOrder(int sortOrder) {
        this.sortOrder = sortOrder;
    }

    public Long getId() {
        return id;
    }

    public LocalizedText getName() {
        return new LocalizedText(nameKo, nameEn);
    }

    public MediaFile getLogo() {
        return logo;
    }

    public String getIcon() {
        return icon;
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
