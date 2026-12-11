package com.futureai.homepage.popup;

import com.futureai.homepage.common.i18n.LocalizedText;
import com.futureai.homepage.media.ImageRef;
import java.time.Instant;

public final class PopupResponses {

    private PopupResponses() {
    }

    public record AdminPopup(Long id, int sortOrder, ImageRef image, ImageRef imageEn, String title, Long imageId,
                             Long imageEnId, LocalizedText alt, String linkUrl, boolean openInNewTab,
                             Instant startsAt, Instant endsAt, boolean active, Instant createdAt,
                             Instant updatedAt) {
        static AdminPopup from(Popup p) {
            ImageRef image = ImageRef.of(p.getImage());
            ImageRef imageEn = ImageRef.of(p.getImageEn());
            return new AdminPopup(p.getId(), p.getSortOrder(), image, imageEn, p.getTitle(), image.id(),
                    imageEn == null ? null : imageEn.id(), new LocalizedText(p.getAltKo(), p.getAltEn()),
                    p.getLinkUrl(), p.isOpenInNewTab(), p.getStartsAt(), p.getEndsAt(), p.isActive(),
                    p.getCreatedAt(), p.getUpdatedAt());
        }
    }

    /** 공개 응답. imageEn은 영문 이미지가 없으면 image와 같다. */
    public record PublicPopup(Long id, ImageRef image, ImageRef imageEn, LocalizedText alt, String linkUrl,
                              boolean openInNewTab) {
        static PublicPopup from(Popup p) {
            ImageRef image = ImageRef.publicOf(p.getImage());
            ImageRef imageEn = p.getImageEn() == null ? image : ImageRef.publicOf(p.getImageEn());
            return new PublicPopup(p.getId(), image, imageEn,
                    new LocalizedText(p.getAltKo(), p.getAltEn()).withFallback(), p.getLinkUrl(),
                    p.isOpenInNewTab());
        }
    }
}
