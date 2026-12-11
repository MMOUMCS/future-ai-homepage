package com.futureai.homepage.popup;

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
@Table(name = "popup")
public class Popup {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, length = 100)
    private String title;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "image_id", nullable = false)
    private MediaFile image;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "image_en_id")
    private MediaFile imageEn;

    @Column(name = "alt_ko", nullable = false, length = 200)
    private String altKo;

    @Column(name = "alt_en", length = 200)
    private String altEn;

    @Column(name = "link_url", length = 500)
    private String linkUrl;

    @Column(name = "open_in_new_tab", nullable = false)
    private boolean openInNewTab;

    @Column(name = "starts_at", nullable = false)
    private Instant startsAt;

    @Column(name = "ends_at")
    private Instant endsAt;

    @Column(name = "sort_order", nullable = false)
    private int sortOrder;

    @Column(name = "is_active", nullable = false)
    private boolean active;

    @Column(name = "created_at", nullable = false, updatable = false)
    private Instant createdAt;

    @Column(name = "updated_at", nullable = false)
    private Instant updatedAt;

    protected Popup() {
    }

    public Popup(int sortOrder, Instant now) {
        this.sortOrder = sortOrder;
        this.createdAt = now;
        this.updatedAt = now;
    }

    public void update(String title, MediaFile image, MediaFile imageEn, String altKo, String altEn, String linkUrl,
                       boolean openInNewTab, Instant startsAt, Instant endsAt, boolean active, Instant now) {
        this.title = title;
        this.image = image;
        this.imageEn = imageEn;
        this.altKo = altKo;
        this.altEn = altEn;
        this.linkUrl = linkUrl;
        this.openInNewTab = openInNewTab;
        this.startsAt = startsAt;
        this.endsAt = endsAt;
        this.active = active;
        this.updatedAt = now;
    }

    public void changeSortOrder(int sortOrder) {
        this.sortOrder = sortOrder;
    }

    public Long getId() {
        return id;
    }

    public String getTitle() {
        return title;
    }

    public MediaFile getImage() {
        return image;
    }

    public MediaFile getImageEn() {
        return imageEn;
    }

    public String getAltKo() {
        return altKo;
    }

    public String getAltEn() {
        return altEn;
    }

    public String getLinkUrl() {
        return linkUrl;
    }

    public boolean isOpenInNewTab() {
        return openInNewTab;
    }

    public Instant getStartsAt() {
        return startsAt;
    }

    public Instant getEndsAt() {
        return endsAt;
    }

    public int getSortOrder() {
        return sortOrder;
    }

    public boolean isActive() {
        return active;
    }

    public Instant getCreatedAt() {
        return createdAt;
    }

    public Instant getUpdatedAt() {
        return updatedAt;
    }
}
