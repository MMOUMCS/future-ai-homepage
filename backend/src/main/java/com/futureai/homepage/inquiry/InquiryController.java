package com.futureai.homepage.inquiry;

import com.futureai.homepage.common.api.PageResponse;
import com.futureai.homepage.common.web.ClientIp;
import com.futureai.homepage.inquiry.InquiryResponses.AdminInquiry;
import com.futureai.homepage.inquiry.InquiryResponses.InquirySummary;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.validation.Valid;
import java.time.LocalDate;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

@RestController
public class InquiryController {

    private final InquiryService service;

    public InquiryController(InquiryService service) {
        this.service = service;
    }

    @PostMapping("/api/public/inquiries")
    public ResponseEntity<Void> create(@Valid @RequestBody InquiryCreateRequest request, HttpServletRequest http) {
        service.create(request, ClientIp.of(http));
        return ResponseEntity.accepted().build();
    }

    @GetMapping("/api/admin/inquiries")
    public PageResponse<AdminInquiry> list(@RequestParam(required = false) Inquiry.Status status,
                                           @RequestParam(required = false) Inquiry.Category category,
                                           @RequestParam(required = false) String q,
                                           @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate from,
                                           @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate to,
                                           @RequestParam(defaultValue = "0") int page,
                                           @RequestParam(defaultValue = "10") int size) {
        return service.list(status, category, q, from, to, page, size);
    }

    /** 관리자 메뉴 배지용: 새 문의 수, 알림 메일 실패 수. */
    @GetMapping("/api/admin/inquiries/summary")
    public InquirySummary summary() {
        return service.summary();
    }

    @GetMapping("/api/admin/inquiries/{id}")
    public AdminInquiry get(@PathVariable Long id) {
        return service.get(id);
    }

    @PatchMapping("/api/admin/inquiries/{id}")
    public AdminInquiry patch(@PathVariable Long id, @Valid @RequestBody InquiryPatchRequest request) {
        return service.patch(id, request);
    }

    @DeleteMapping("/api/admin/inquiries/{id}")
    public ResponseEntity<Void> delete(@PathVariable Long id) {
        service.delete(id);
        return ResponseEntity.noContent().build();
    }
}
