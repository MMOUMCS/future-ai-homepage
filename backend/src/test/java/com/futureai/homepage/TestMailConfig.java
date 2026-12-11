package com.futureai.homepage;

import jakarta.mail.internet.MimeMessage;
import java.util.List;
import java.util.concurrent.CopyOnWriteArrayList;
import org.springframework.boot.test.context.TestConfiguration;
import org.springframework.context.annotation.Bean;
import org.springframework.mail.MailSendException;
import org.springframework.mail.javamail.JavaMailSenderImpl;

/** 실제로 보내지 않고 보낸 메일을 모아 두는 메일 발송기. fail을 true로 하면 발송 실패를 흉내 낸다. */
@TestConfiguration(proxyBeanMethods = false)
public class TestMailConfig {

    @Bean
    public CapturingMailSender javaMailSender() {
        return new CapturingMailSender();
    }

    public static class CapturingMailSender extends JavaMailSenderImpl {

        private final List<MimeMessage> sent = new CopyOnWriteArrayList<>();
        private volatile boolean fail;

        @Override
        public void send(MimeMessage... messages) {
            if (fail) {
                throw new MailSendException("simulated failure");
            }
            sent.addAll(List.of(messages));
        }

        public List<MimeMessage> sent() {
            return sent;
        }

        public void reset(boolean fail) {
            sent.clear();
            this.fail = fail;
        }
    }
}
