package com.futureai.homepage.company;

import com.futureai.homepage.common.api.ReorderRequest;
import com.futureai.homepage.company.CompanyHistoryService.AdminHistory;
import com.futureai.homepage.company.CompanyHistoryService.PublicHistory;
import com.futureai.homepage.company.PartnerService.AdminPartner;
import com.futureai.homepage.company.PartnerService.PublicPartner;
import jakarta.validation.Valid;
import java.util.List;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

/** 회사소개: 연혁, 협력 기관 */
@RestController
public class CompanyController {

    private final CompanyHistoryService historyService;
    private final PartnerService partnerService;

    public CompanyController(CompanyHistoryService historyService, PartnerService partnerService) {
        this.historyService = historyService;
        this.partnerService = partnerService;
    }

    @GetMapping("/api/public/company/history")
    public List<PublicHistory> publicHistory() {
        return historyService.publicList();
    }

    @GetMapping("/api/admin/company/history")
    public List<AdminHistory> adminHistory() {
        return historyService.adminList();
    }

    @PostMapping("/api/admin/company/history")
    @ResponseStatus(HttpStatus.CREATED)
    public AdminHistory createHistory(@Valid @RequestBody HistoryForm form) {
        return historyService.create(form);
    }

    @PutMapping("/api/admin/company/history/{id}")
    public AdminHistory updateHistory(@PathVariable Long id, @Valid @RequestBody HistoryForm form) {
        return historyService.update(id, form);
    }

    @DeleteMapping("/api/admin/company/history/{id}")
    public ResponseEntity<Void> deleteHistory(@PathVariable Long id) {
        historyService.delete(id);
        return ResponseEntity.noContent().build();
    }

    @GetMapping("/api/public/partners")
    public List<PublicPartner> publicPartners() {
        return partnerService.publicList();
    }

    @GetMapping("/api/admin/partners")
    public List<AdminPartner> adminPartners() {
        return partnerService.adminList();
    }

    @PostMapping("/api/admin/partners")
    @ResponseStatus(HttpStatus.CREATED)
    public AdminPartner createPartner(@Valid @RequestBody PartnerForm form) {
        return partnerService.create(form);
    }

    @PutMapping("/api/admin/partners/order")
    public ResponseEntity<Void> reorderPartners(@Valid @RequestBody ReorderRequest request) {
        partnerService.reorder(request.ids());
        return ResponseEntity.noContent().build();
    }

    @PutMapping("/api/admin/partners/{id}")
    public AdminPartner updatePartner(@PathVariable Long id, @Valid @RequestBody PartnerForm form) {
        return partnerService.update(id, form);
    }

    @DeleteMapping("/api/admin/partners/{id}")
    public ResponseEntity<Void> deletePartner(@PathVariable Long id) {
        partnerService.delete(id);
        return ResponseEntity.noContent().build();
    }
}
