package com.futureai.homepage.cases;

import com.futureai.homepage.common.i18n.LocalizedText;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import java.time.Instant;

/** 구축사례 분류. 코드는 화면 주소에 쓰여 고정이고, 이름·설명만 바꾼다. */
@Entity
@Table(name = "project_case_category")
public class CaseCategory {

    @Id
    @Column(length = 20)
    private String code;

    @Column(nullable = false, length = 50)
    private String tag;

    @Column(name = "name_ko", nullable = false)
    private String nameKo;
    @Column(name = "name_en")
    private String nameEn;
    @Column(name = "description_ko", nullable = false)
    private String descriptionKo;
    @Column(name = "description_en")
    private String descriptionEn;

    @Column(name = "sort_order", nullable = false)
    private int sortOrder;

    @Column(name = "updated_at", nullable = false)
    private Instant updatedAt;

    protected CaseCategory() {
    }

    public void update(String tag, LocalizedText name, LocalizedText description, Instant now) {
        this.tag = tag;
        this.nameKo = name.ko();
        this.nameEn = name.en();
        this.descriptionKo = description.ko();
        this.descriptionEn = description.en();
        this.updatedAt = now;
    }

    public String getCode() {
        return code;
    }

    public String getTag() {
        return tag;
    }

    public LocalizedText getName() {
        return new LocalizedText(nameKo, nameEn);
    }

    public LocalizedText getDescription() {
        return new LocalizedText(descriptionKo, descriptionEn);
    }

    public int getSortOrder() {
        return sortOrder;
    }
}
