package com.futureai.homepage.common.api;

import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Sort;

/** page·size 쿼리 파라미터를 안전한 범위로 맞춘다. (page 0 이상, size 1~100) */
public final class PageRequests {

    public static final int MAX_SIZE = 100;

    private PageRequests() {
    }

    public static PageRequest of(int page, int size, Sort sort) {
        int safePage = Math.max(page, 0);
        int safeSize = Math.min(Math.max(size, 1), MAX_SIZE);
        return PageRequest.of(safePage, safeSize, sort);
    }
}
