package com.futureai.homepage.solution;

import com.futureai.homepage.common.i18n.LocalizedText;

/** 다른 화면(사업영역, 구축사례)에서 쓰는 솔루션 요약 (OpenAPI PublicSolutionSummary). */
public record SolutionSummary(Long id, String slug, String name, String groupCode, LocalizedText function) {

    public static SolutionSummary of(Solution s, boolean publicView) {
        return new SolutionSummary(s.getId(), s.getSlug(), s.getName(), s.getGroupCode(),
                publicView ? s.getFunction().withFallback() : s.getFunction());
    }
}
