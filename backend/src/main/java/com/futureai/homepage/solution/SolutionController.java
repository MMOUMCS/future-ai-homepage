package com.futureai.homepage.solution;

import com.futureai.homepage.common.api.ReorderRequest;
import com.futureai.homepage.solution.SolutionService.AdminSolution;
import com.futureai.homepage.solution.SolutionService.PublicSolution;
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
public class SolutionController {

    private final SolutionService service;

    public SolutionController(SolutionService service) {
        this.service = service;
    }

    @GetMapping("/api/public/solutions")
    public List<SolutionSummary> publicList() {
        return service.publicList();
    }

    @GetMapping("/api/public/solutions/{slug}")
    public PublicSolution publicGet(@PathVariable String slug) {
        return service.publicGet(slug);
    }

    @GetMapping("/api/admin/solutions")
    public List<AdminSolution> adminList() {
        return service.adminList();
    }

    @GetMapping("/api/admin/solutions/{id}")
    public AdminSolution adminGet(@PathVariable Long id) {
        return service.adminGet(id);
    }

    @PostMapping("/api/admin/solutions")
    @ResponseStatus(HttpStatus.CREATED)
    public AdminSolution create(@Valid @RequestBody SolutionForm form) {
        return service.create(form);
    }

    @PutMapping("/api/admin/solutions/order")
    public ResponseEntity<Void> reorder(@Valid @RequestBody ReorderRequest request) {
        service.reorder(request.ids());
        return ResponseEntity.noContent().build();
    }

    @PutMapping("/api/admin/solutions/{id}")
    public AdminSolution update(@PathVariable Long id, @Valid @RequestBody SolutionForm form) {
        return service.update(id, form);
    }

    @DeleteMapping("/api/admin/solutions/{id}")
    public ResponseEntity<Void> delete(@PathVariable Long id) {
        service.delete(id);
        return ResponseEntity.noContent().build();
    }
}
