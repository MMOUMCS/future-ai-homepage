package com.futureai.homepage.business;

import com.futureai.homepage.common.api.ReorderRequest;
import com.futureai.homepage.business.BusinessAreaService.AdminBusinessArea;
import com.futureai.homepage.business.BusinessAreaService.PublicBusinessArea;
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

@RestController
public class BusinessAreaController {

    private final BusinessAreaService service;

    public BusinessAreaController(BusinessAreaService service) {
        this.service = service;
    }

    @GetMapping("/api/public/business-areas")
    public List<BusinessAreaService.Summary> publicList() {
        return service.publicList();
    }

    @GetMapping("/api/public/business-areas/{slug}")
    public PublicBusinessArea publicGet(@PathVariable String slug) {
        return service.publicGet(slug);
    }

    @GetMapping("/api/admin/business-areas")
    public List<AdminBusinessArea> adminList() {
        return service.adminList();
    }

    @GetMapping("/api/admin/business-areas/{id}")
    public AdminBusinessArea adminGet(@PathVariable Long id) {
        return service.adminGet(id);
    }

    @PostMapping("/api/admin/business-areas")
    @ResponseStatus(HttpStatus.CREATED)
    public AdminBusinessArea create(@Valid @RequestBody BusinessAreaForm form) {
        return service.create(form);
    }

    @PutMapping("/api/admin/business-areas/order")
    public ResponseEntity<Void> reorder(@Valid @RequestBody ReorderRequest request) {
        service.reorder(request.ids());
        return ResponseEntity.noContent().build();
    }

    @PutMapping("/api/admin/business-areas/{id}")
    public AdminBusinessArea update(@PathVariable Long id, @Valid @RequestBody BusinessAreaForm form) {
        return service.update(id, form);
    }

    @DeleteMapping("/api/admin/business-areas/{id}")
    public ResponseEntity<Void> delete(@PathVariable Long id) {
        service.delete(id);
        return ResponseEntity.noContent().build();
    }
}
