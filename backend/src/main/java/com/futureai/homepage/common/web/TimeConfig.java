package com.futureai.homepage.common.web;

import java.time.Clock;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

/** 시간을 다루는 코드는 Clock을 주입받아 테스트에서 시각을 바꿀 수 있게 한다. */
@Configuration
public class TimeConfig {

    @Bean
    public Clock clock() {
        return Clock.systemUTC();
    }
}
