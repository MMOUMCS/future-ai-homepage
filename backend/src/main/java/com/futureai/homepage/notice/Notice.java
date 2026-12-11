package com.futureai.homepage.notice;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import java.time.Instant;

@Entity
@Table(name = "notice")
public class Notice {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "title_ko", nullable = false, length = 200)
    private String titleKo;

    @Column(name = "title_en", length = 200)
    private String titleEn;

    @Column(name = "body_html_ko", nullable = false, columnDefinition = "text")
    private String bodyHtmlKo;

    @Column(name = "body_html_en", columnDefinition = "text")
    private String bodyHtmlEn;

    @Column(name = "author_name", nullable = false, length = 50)
    private String authorName;

    @Column(name = "is_pinned", nullable = false)
    private boolean pinned;

    @Column(name = "is_published", nullable = false)
    private boolean published;

    @Column(name = "published_at", nullable = false)
    private Instant publishedAt;

    @Column(name = "view_count", nullable = false, insertable = false, updatable = false)
    private long viewCount;

    @Column(name = "created_at", nullable = false, updatable = false)
    private Instant createdAt;

    @Column(name = "updated_at", nullable = false)
    private Instant updatedAt;

    protected Notice() {
    }

    public Notice(Instant now) {
        this.createdAt = now;
        this.updatedAt = now;
    }

    public void update(String titleKo, String titleEn, String bodyHtmlKo, String bodyHtmlEn, String authorName,
                       boolean pinned, boolean published, Instant publishedAt, Instant now) {
        this.titleKo = titleKo;
        this.titleEn = titleEn;
        this.bodyHtmlKo = bodyHtmlKo;
        this.bodyHtmlEn = bodyHtmlEn;
        this.authorName = authorName;
        this.pinned = pinned;
        this.published = published;
        this.publishedAt = publishedAt;
        this.updatedAt = now;
    }

    public Long getId() {
        return id;
    }

    public String getTitleKo() {
        return titleKo;
    }

    public String getTitleEn() {
        return titleEn;
    }

    public String getBodyHtmlKo() {
        return bodyHtmlKo;
    }

    public String getBodyHtmlEn() {
        return bodyHtmlEn;
    }

    public String getAuthorName() {
        return authorName;
    }

    public boolean isPinned() {
        return pinned;
    }

    public boolean isPublished() {
        return published;
    }

    public Instant getPublishedAt() {
        return publishedAt;
    }

    public long getViewCount() {
        return viewCount;
    }

    public Instant getCreatedAt() {
        return createdAt;
    }

    public Instant getUpdatedAt() {
        return updatedAt;
    }
}
