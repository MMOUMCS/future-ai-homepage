package com.futureai.homepage.inquiry;

import com.futureai.homepage.setting.SiteSettingService;
import jakarta.mail.internet.MimeMessage;
import java.time.Clock;
import java.time.Instant;
import java.time.ZoneId;
import java.time.format.DateTimeFormatter;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.ObjectProvider;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.mail.javamail.MimeMessageHelper;
import org.springframework.scheduling.annotation.Async;
import org.springframework.stereotype.Component;
import org.springframework.transaction.event.TransactionalEventListener;
import org.springframework.transaction.support.TransactionTemplate;

/**
 * 문의 알림 메일. 접수 트랜잭션이 커밋된 뒤 별도 스레드에서 보내므로 메일 서버가 느리거나 실패해도 접수에는 영향이 없다.
 * 결과는 inquiry.notify_status에 남긴다 (SENT, FAILED, 받을 주소·보내는 주소·SMTP 설정이 없으면 SKIPPED).
 */
@Component
public class InquiryNotifier {

    private static final Logger log = LoggerFactory.getLogger(InquiryNotifier.class);
    private static final DateTimeFormatter TIME = DateTimeFormatter.ofPattern("yyyy-MM-dd HH:mm")
            .withZone(ZoneId.of("Asia/Seoul"));

    private final InquiryRepository repository;
    private final SiteSettingService siteSettingService;
    private final ObjectProvider<JavaMailSender> mailSender;
    private final InquiryProperties properties;
    private final TransactionTemplate transactionTemplate;
    private final Clock clock;

    public InquiryNotifier(InquiryRepository repository, SiteSettingService siteSettingService,
                           ObjectProvider<JavaMailSender> mailSender, InquiryProperties properties,
                           TransactionTemplate transactionTemplate, Clock clock) {
        this.repository = repository;
        this.siteSettingService = siteSettingService;
        this.mailSender = mailSender;
        this.properties = properties;
        this.transactionTemplate = transactionTemplate;
        this.clock = clock;
    }

    @Async
    @TransactionalEventListener
    public void onCreated(InquiryCreatedEvent event) {
        Inquiry inquiry = repository.findById(event.inquiryId()).orElse(null);
        if (inquiry == null) {
            return;
        }
        Inquiry.NotifyStatus result = send(inquiry);
        transactionTemplate.executeWithoutResult(status -> repository.findById(inquiry.getId())
                .ifPresent(i -> i.markNotified(result, Instant.now(clock))));
    }

    private Inquiry.NotifyStatus send(Inquiry inquiry) {
        String to = siteSettingService.inquiryNotifyEmail();
        JavaMailSender sender = mailSender.getIfAvailable();
        if (to == null || sender == null || properties.mailFrom().isBlank()) {
            return Inquiry.NotifyStatus.SKIPPED;
        }
        try {
            MimeMessage message = sender.createMimeMessage();
            MimeMessageHelper helper = new MimeMessageHelper(message, false, "UTF-8");
            helper.setFrom(properties.mailFrom());
            helper.setTo(to);
            helper.setReplyTo(inquiry.getEmail());
            helper.setSubject(subject(inquiry));
            helper.setText(body(inquiry), false);
            sender.send(message);
            return Inquiry.NotifyStatus.SENT;
        } catch (Exception e) {
            // 받는 사람 주소 등 개인정보가 로그에 남지 않도록 문의 번호와 오류 종류만 남긴다
            log.warn("Inquiry notification failed: inquiryId={}, error={}", inquiry.getId(), e.getClass().getSimpleName());
            return Inquiry.NotifyStatus.FAILED;
        }
    }

    static String subject(Inquiry inquiry) {
        return oneLine("[홈페이지 문의] %s - %s".formatted(categoryLabel(inquiry.getCategory()), inquiry.getName()));
    }

    private String body(Inquiry i) {
        StringBuilder text = new StringBuilder();
        text.append("홈페이지에 새 문의가 접수되었습니다.\n\n");
        line(text, "접수 번호", String.valueOf(i.getId()));
        line(text, "접수 시각", TIME.format(i.getCreatedAt()));
        line(text, "분류", categoryLabel(i.getCategory()));
        line(text, "관심 제품", i.getProductInterest() == null ? "상담 후 결정" : i.getProductInterest().toUpperCase());
        line(text, "이름", i.getName());
        line(text, "기관·회사", i.getOrganization());
        line(text, "메일", i.getEmail());
        line(text, "연락처", i.getPhone());
        text.append("\n[문의 내용]\n").append(i.getMessage()).append("\n");
        if (!properties.adminUrl().isBlank()) {
            text.append("\n관리자 화면에서 보기: ").append(properties.adminUrl()).append("\n");
        }
        return text.toString();
    }

    private static void line(StringBuilder text, String label, String value) {
        text.append(label).append(": ").append(value == null || value.isBlank() ? "-" : oneLine(value)).append('\n');
    }

    private static String oneLine(String value) {
        return value.replaceAll("[\\r\\n\\t]+", " ").strip();
    }

    static String categoryLabel(Inquiry.Category category) {
        return switch (category) {
            case PRODUCT -> "제품문의";
            case SUPPORT -> "유지보수·기술지원";
            case PARTNERSHIP -> "제안·협업";
        };
    }
}
