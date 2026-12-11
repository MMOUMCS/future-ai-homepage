package com.futureai.homepage.media;

import com.futureai.homepage.admin.audit.AuditAction;
import com.futureai.homepage.admin.audit.AuditLogService;
import com.futureai.homepage.common.api.PageRequests;
import com.futureai.homepage.common.api.PageResponse;
import com.futureai.homepage.common.error.ApiException;
import java.io.IOException;
import java.io.UncheckedIOException;
import java.time.Clock;
import java.time.Instant;
import java.util.HashSet;
import java.util.List;
import java.util.Set;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Sort;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.transaction.support.TransactionSynchronization;
import org.springframework.transaction.support.TransactionSynchronizationManager;
import org.springframework.web.multipart.MultipartFile;

@Service
public class MediaService {

    public static final long MAX_FILE_SIZE = 10L * 1024 * 1024;
    private static final int MAX_ALT_LENGTH = 200;

    private final MediaFileRepository repository;
    private final MediaStorage storage;
    private final ImageProcessor imageProcessor;
    private final AuditLogService auditLogService;
    private final Clock clock;

    public MediaService(MediaFileRepository repository, MediaStorage storage, ImageProcessor imageProcessor,
                        AuditLogService auditLogService, Clock clock) {
        this.repository = repository;
        this.storage = storage;
        this.imageProcessor = imageProcessor;
        this.auditLogService = auditLogService;
        this.clock = clock;
    }

    @Transactional
    public MediaResponse upload(MultipartFile file, String altKo, String altEn) {
        if (file == null || file.isEmpty()) {
            throw ApiException.badRequest("이미지 파일을 선택해 주세요.");
        }
        if (file.getSize() > MAX_FILE_SIZE) {
            throw new ApiException(HttpStatus.CONTENT_TOO_LARGE, "파일은 10MB 이하만 올릴 수 있습니다.");
        }
        validateAlt(altKo, altEn);

        ImageProcessor.ProcessedImage image = imageProcessor.process(readBytes(file));
        String key = storage.save(image.data(), image.type().extension());
        // DB 저장이 실패해 롤백되면 방금 쓴 파일도 지운다
        afterRollback(() -> storage.delete(key));

        MediaFile saved = repository.save(new MediaFile(key, cleanFilename(file.getOriginalFilename()),
                image.type().contentType(), image.data().length, image.width(), image.height(),
                blankToNull(altKo), blankToNull(altEn), Instant.now(clock)));
        auditLogService.record(AuditAction.CREATE, "MEDIA", saved.getId());
        return MediaResponse.from(saved, false);
    }

    @Transactional(readOnly = true)
    public PageResponse<MediaResponse> list(int page, int size) {
        Page<MediaFile> result = repository.findAll(
                PageRequests.of(page, size, Sort.by(Sort.Direction.DESC, "createdAt", "id")));
        Set<Long> inUse = findInUse(result.getContent().stream().map(MediaFile::getId).toList());
        return PageResponse.of(result, file -> MediaResponse.from(file, inUse.contains(file.getId())));
    }

    @Transactional
    public MediaResponse updateAlt(Long id, MediaAltRequest.Alt alt) {
        MediaFile file = get(id);
        file.changeAlt(blankToNull(alt.ko()), blankToNull(alt.en()));
        auditLogService.record(AuditAction.UPDATE, "MEDIA", id);
        return MediaResponse.from(file, !findInUse(List.of(id)).isEmpty());
    }

    /** 사용 중인 이미지는 지울 수 없다. 파일은 DB 삭제가 커밋된 뒤에 지운다. */
    @Transactional
    public void delete(Long id) {
        MediaFile file = get(id);
        if (!findInUse(List.of(id)).isEmpty()) {
            throw ApiException.conflict("사용 중인 이미지는 삭제할 수 없습니다. 사용하는 곳에서 먼저 이미지를 바꿔 주세요.");
        }
        repository.delete(file);
        repository.flush();
        auditLogService.record(AuditAction.DELETE, "MEDIA", id);
        String key = file.getStorageKey();
        TransactionSynchronizationManager.registerSynchronization(new TransactionSynchronization() {
            @Override
            public void afterCommit() {
                storage.delete(key);
            }
        });
    }

    private MediaFile get(Long id) {
        return repository.findById(id).orElseThrow(() -> ApiException.notFound("이미지를 찾을 수 없습니다."));
    }

    private Set<Long> findInUse(List<Long> ids) {
        return ids.isEmpty() ? Set.of() : new HashSet<>(repository.findIdsInUse(ids));
    }

    private static void afterRollback(Runnable action) {
        TransactionSynchronizationManager.registerSynchronization(new TransactionSynchronization() {
            @Override
            public void afterCompletion(int status) {
                if (status != STATUS_COMMITTED) {
                    action.run();
                }
            }
        });
    }

    private static byte[] readBytes(MultipartFile file) {
        try {
            return file.getBytes();
        } catch (IOException e) {
            throw new UncheckedIOException(e);
        }
    }

    private static void validateAlt(String altKo, String altEn) {
        if ((altKo != null && altKo.length() > MAX_ALT_LENGTH) || (altEn != null && altEn.length() > MAX_ALT_LENGTH)) {
            throw ApiException.badRequest("대체 텍스트는 200자 이하로 입력해 주세요.");
        }
    }

    /** 경로 부분을 버리고 파일 이름만 남긴다. 표시용이며 저장 경로에는 쓰지 않는다. */
    static String cleanFilename(String name) {
        if (name == null || name.isBlank()) {
            return "image";
        }
        String base = name.replace('\\', '/');
        base = base.substring(base.lastIndexOf('/') + 1).replaceAll("[\\p{Cntrl}]", "").trim();
        if (base.isEmpty()) {
            return "image";
        }
        return base.length() <= 255 ? base : base.substring(base.length() - 255);
    }

    private static String blankToNull(String value) {
        return value == null || value.isBlank() ? null : value.trim();
    }
}
