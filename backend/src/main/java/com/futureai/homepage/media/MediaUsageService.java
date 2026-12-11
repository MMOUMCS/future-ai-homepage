package com.futureai.homepage.media;

import java.util.Collection;
import java.util.List;
import java.util.Set;
import org.springframework.jdbc.core.namedparam.MapSqlParameterSource;
import org.springframework.jdbc.core.namedparam.NamedParameterJdbcTemplate;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

/**
 * FK로 묶을 수 없는 곳(공지 본문, JSONB)에서 쓰는 이미지를 media_usage에 기록한다.
 * 기록된 이미지는 MediaService.delete에서 삭제가 막힌다.
 */
@Service
public class MediaUsageService {

    private final NamedParameterJdbcTemplate jdbc;

    public MediaUsageService(NamedParameterJdbcTemplate jdbc) {
        this.jdbc = jdbc;
    }

    /** 이 콘텐츠가 쓰는 이미지 목록을 통째로 바꾼다. */
    @Transactional
    public void replace(String ownerType, Object ownerId, Collection<Long> mediaIds) {
        MapSqlParameterSource owner = new MapSqlParameterSource()
                .addValue("type", ownerType)
                .addValue("id", String.valueOf(ownerId));
        jdbc.update("DELETE FROM media_usage WHERE owner_type = :type AND owner_id = :id", owner);
        for (Long mediaId : Set.copyOf(mediaIds)) {
            jdbc.update("""
                    INSERT INTO media_usage (media_id, owner_type, owner_id) VALUES (:media, :type, :id)
                    ON CONFLICT DO NOTHING
                    """, new MapSqlParameterSource(owner.getValues()).addValue("media", mediaId));
        }
    }

    @Transactional
    public void clear(String ownerType, Object ownerId) {
        replace(ownerType, ownerId, List.of());
    }

    /** /uploads/ 주소의 storage key로 이미지 id를 찾는다. 없는 key는 무시한다. */
    @Transactional(readOnly = true)
    public List<Long> findIdsByStorageKeys(Collection<String> storageKeys) {
        if (storageKeys.isEmpty()) {
            return List.of();
        }
        return jdbc.queryForList("SELECT id FROM media_file WHERE storage_key IN (:keys)",
                new MapSqlParameterSource("keys", storageKeys), Long.class);
    }
}
