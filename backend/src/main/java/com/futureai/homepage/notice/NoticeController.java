package com.futureai.homepage.notice;

import com.futureai.homepage.common.api.PageResponse;
import com.futureai.homepage.notice.NoticeResponses.AdminNotice;
import com.futureai.homepage.notice.NoticeResponses.AdminNoticeSummary;
import com.futureai.homepage.notice.NoticeResponses.PublicNotice;
import com.futureai.homepage.notice.NoticeResponses.PublicNoticeSummary;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

@RestController
public class NoticeController {

    private final NoticeService service;

    public NoticeController(NoticeService service) {
        this.service = service;
    }

    @GetMapping("/api/public/notices")
    public PageResponse<PublicNoticeSummary> publicList(@RequestParam(required = false) String q,
                                                        @RequestParam(defaultValue = "0") int page,
                                                        @RequestParam(defaultValue = "10") int size) {
        return service.publicList(q, page, size);
    }

    @GetMapping("/api/public/notices/{id}")
    public PublicNotice publicGet(@PathVariable Long id) {
        return service.publicGet(id);
    }

    @GetMapping("/api/admin/notices")
    public PageResponse<AdminNoticeSummary> adminList(@RequestParam(required = false) String q,
                                                      @RequestParam(defaultValue = "0") int page,
                                                      @RequestParam(defaultValue = "10") int size) {
        return service.adminList(q, page, size);
    }

    @GetMapping("/api/admin/notices/{id}")
    public AdminNotice adminGet(@PathVariable Long id) {
        return service.adminGet(id);
    }

    @PostMapping("/api/admin/notices")
    @ResponseStatus(HttpStatus.CREATED)
    public AdminNotice create(@Valid @RequestBody NoticeForm form) {
        return service.create(form);
    }

    @PutMapping("/api/admin/notices/{id}")
    public AdminNotice update(@PathVariable Long id, @Valid @RequestBody NoticeForm form) {
        return service.update(id, form);
    }

    @DeleteMapping("/api/admin/notices/{id}")
    public ResponseEntity<Void> delete(@PathVariable Long id) {
        service.delete(id);
        return ResponseEntity.noContent().build();
    }
}
