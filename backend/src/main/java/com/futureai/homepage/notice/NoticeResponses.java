package com.futureai.homepage.notice;

import com.futureai.homepage.common.i18n.LocalizedText;
import java.time.Instant;

/** 공지 응답 모양 (OpenAPI AdminNotice, PublicNoticeSummary, PublicNotice). */
public final class NoticeResponses {

    private NoticeResponses() {
    }

    public record AdminNotice(Long id, long viewCount, LocalizedText title, LocalizedText bodyHtml, String authorName,
                              boolean pinned, boolean published, Instant publishedAt, Instant createdAt,
                              Instant updatedAt) {
        static AdminNotice from(Notice n) {
            return new AdminNotice(n.getId(), n.getViewCount(), new LocalizedText(n.getTitleKo(), n.getTitleEn()),
                    new LocalizedText(n.getBodyHtmlKo(), n.getBodyHtmlEn()), n.getAuthorName(), n.isPinned(),
                    n.isPublished(), n.getPublishedAt(), n.getCreatedAt(), n.getUpdatedAt());
        }
    }

    /** 관리자 목록에는 본문을 빼서 응답을 가볍게 한다. */
    public record AdminNoticeSummary(Long id, long viewCount, LocalizedText title, String authorName, boolean pinned,
                                     boolean published, Instant publishedAt, Instant createdAt, Instant updatedAt) {
        static AdminNoticeSummary from(Notice n) {
            return new AdminNoticeSummary(n.getId(), n.getViewCount(),
                    new LocalizedText(n.getTitleKo(), n.getTitleEn()), n.getAuthorName(), n.isPinned(),
                    n.isPublished(), n.getPublishedAt(), n.getCreatedAt(), n.getUpdatedAt());
        }
    }

    public record PublicNoticeSummary(Long id, LocalizedText title, String authorName, boolean pinned,
                                      Instant publishedAt, long viewCount) {
        static PublicNoticeSummary from(Notice n) {
            return new PublicNoticeSummary(n.getId(), new LocalizedText(n.getTitleKo(), n.getTitleEn()).withFallback(),
                    n.getAuthorName(), n.isPinned(), n.getPublishedAt(), n.getViewCount());
        }
    }

    public record PublicNotice(Long id, LocalizedText title, String authorName, boolean pinned, Instant publishedAt,
                               long viewCount, LocalizedText bodyHtml, PublicNoticeSummary prev,
                               PublicNoticeSummary next) {
        static PublicNotice from(Notice n, PublicNoticeSummary prev, PublicNoticeSummary next) {
            PublicNoticeSummary s = PublicNoticeSummary.from(n);
            return new PublicNotice(s.id(), s.title(), s.authorName(), s.pinned(), s.publishedAt(), s.viewCount(),
                    new LocalizedText(n.getBodyHtmlKo(), n.getBodyHtmlEn()).withFallback(), prev, next);
        }
    }
}
