package com.futureai.homepage.common.api;

import com.futureai.homepage.common.error.ApiException;
import java.util.HashSet;
import java.util.List;
import java.util.Set;

public final class SortOrders {

    private SortOrders() {
    }

    /** 보낸 id 목록이 현재 전체 목록과 정확히 같은지(중복·누락 없음) 확인한다. 다른 사람이 동시에 추가·삭제한 경우를 막는다. */
    public static void requireSameSet(List<Long> requested, List<Long> existing) {
        Set<Long> requestedSet = new HashSet<>(requested);
        if (requestedSet.size() != requested.size() || !requestedSet.equals(new HashSet<>(existing))) {
            throw ApiException.conflict("목록이 바뀌었습니다. 새로고침한 뒤 다시 정렬해 주세요.");
        }
    }
}
