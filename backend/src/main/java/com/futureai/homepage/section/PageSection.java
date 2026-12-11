package com.futureai.homepage.section;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import java.time.Instant;
import org.hibernate.annotations.ColumnTransformer;

@Entity
@Table(name = "page_section")
public class PageSection {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "page_key", nullable = false, updatable = false, length = 30)
    private String pageKey;

    @Column(name = "section_key", nullable = false, updatable = false, length = 50)
    private String sectionKey;

    /** JSON 문자열. 저장할 때 jsonb로 바꾼다. */
    @Column(nullable = false, columnDefinition = "jsonb")
    @ColumnTransformer(write = "?::jsonb")
    private String content;

    @Column(name = "is_visible", nullable = false)
    private boolean visible;

    @Column(name = "updated_at", nullable = false)
    private Instant updatedAt;

    protected PageSection() {
    }

    public PageSection(String pageKey, String sectionKey) {
        this.pageKey = pageKey;
        this.sectionKey = sectionKey;
    }

    public void update(String content, boolean visible, Instant now) {
        this.content = content;
        this.visible = visible;
        this.updatedAt = now;
    }

    public String getPageKey() {
        return pageKey;
    }

    public String getSectionKey() {
        return sectionKey;
    }

    public String getContent() {
        return content;
    }

    public boolean isVisible() {
        return visible;
    }

    public Instant getUpdatedAt() {
        return updatedAt;
    }
}
