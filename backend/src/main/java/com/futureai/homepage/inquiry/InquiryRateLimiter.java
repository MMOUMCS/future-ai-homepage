package com.futureai.homepage.inquiry;

import java.time.Clock;
import java.time.Instant;
import java.util.ArrayDeque;
import java.util.Deque;
import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;
import org.springframework.stereotype.Component;

/**
 * IP별 문의 접수 횟수 제한 (기본 10분에 5건). 서버 한 대 운영이라 메모리에 둔다.
 * 재시작하면 기록이 초기화되지만 스팸 방지 목적에는 충분하다.
 */
@Component
public class InquiryRateLimiter {

    /** 기록이 이만큼 쌓이면 오래된 IP를 한 번에 정리한다. */
    private static final int CLEANUP_THRESHOLD = 10_000;

    private final Map<String, Deque<Instant>> hits = new ConcurrentHashMap<>();
    private final InquiryProperties properties;
    private final Clock clock;

    public InquiryRateLimiter(InquiryProperties properties, Clock clock) {
        this.properties = properties;
        this.clock = clock;
    }

    /** 허용되면 기록하고 true, 한도를 넘었으면 false. */
    public boolean tryAcquire(String ip) {
        Instant now = Instant.now(clock);
        Instant windowStart = now.minus(properties.rateLimitWindow());
        if (hits.size() > CLEANUP_THRESHOLD) {
            hits.entrySet().removeIf(entry -> {
                synchronized (entry.getValue()) {
                    return entry.getValue().isEmpty() || entry.getValue().peekLast().isBefore(windowStart);
                }
            });
        }
        Deque<Instant> times = hits.computeIfAbsent(ip, key -> new ArrayDeque<>());
        synchronized (times) {
            while (!times.isEmpty() && !times.peekFirst().isAfter(windowStart)) {
                times.pollFirst();
            }
            if (times.size() >= properties.rateLimitCount()) {
                return false;
            }
            times.addLast(now);
            return true;
        }
    }

    /** 테스트용: 기록 초기화. */
    void reset() {
        hits.clear();
    }
}
