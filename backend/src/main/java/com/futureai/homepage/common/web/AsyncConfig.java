package com.futureai.homepage.common.web;

import org.springframework.context.annotation.Configuration;
import org.springframework.scheduling.annotation.EnableAsync;
import org.springframework.scheduling.annotation.EnableScheduling;

/** 문의 알림 메일(@Async)과 보관 기간 지난 문의 파기(@Scheduled)를 켠다. */
@Configuration
@EnableAsync
@EnableScheduling
public class AsyncConfig {
}
