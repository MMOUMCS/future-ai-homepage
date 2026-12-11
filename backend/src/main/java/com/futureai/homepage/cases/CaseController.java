package com.futureai.homepage.cases;

import com.futureai.homepage.cases.CaseService.AdminCase;
import com.futureai.homepage.cases.CaseService.CategoryForm;
import com.futureai.homepage.cases.CaseService.CategoryResponse;
import com.futureai.homepage.cases.CaseService.PublicCase;
import com.futureai.homepage.cases.HomeCaseService.AdminHomeCase;
import com.futureai.homepage.cases.HomeCaseService.PublicHomeCase;
import com.futureai.homepage.common.api.PageResponse;
import com.futureai.homepage.common.api.ReorderRequest;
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
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

/** 구축사례 화면(분류·사업실적)과 메인 구축사례 카드 */
@RestController
public class CaseController {

    private final CaseService caseService;
    private final HomeCaseService homeCaseService;

    public CaseController(CaseService caseService, HomeCaseService homeCaseService) {
        this.caseService = caseService;
        this.homeCaseService = homeCaseService;
    }

    @GetMapping("/api/public/case-categories")
    public List<CategoryResponse> publicCategories() {
        return caseService.categories(true);
    }

    @GetMapping("/api/public/cases")
    public List<PublicCase> publicCases(@RequestParam(required = false) String category,
                                        @RequestParam(required = false) Boolean major) {
        return caseService.publicList(category, Boolean.TRUE.equals(major));
    }

    @GetMapping("/api/public/home-cases")
    public List<PublicHomeCase> publicHomeCases(@RequestParam HomeCase.Kind kind) {
        return homeCaseService.publicList(kind);
    }

    @GetMapping("/api/admin/case-categories")
    public List<CategoryResponse> adminCategories() {
        return caseService.categories(false);
    }

    @PutMapping("/api/admin/case-categories/{code}")
    public CategoryResponse updateCategory(@PathVariable String code, @RequestBody CategoryForm form) {
        return caseService.updateCategory(code, form);
    }

    @GetMapping("/api/admin/cases")
    public PageResponse<AdminCase> adminCases(@RequestParam(required = false) String category,
                                              @RequestParam(required = false) Integer year,
                                              @RequestParam(required = false) String q,
                                              @RequestParam(defaultValue = "0") int page,
                                              @RequestParam(defaultValue = "20") int size) {
        return caseService.adminList(category, year, q, page, size);
    }

    @GetMapping("/api/admin/cases/{id}")
    public AdminCase adminCase(@PathVariable Long id) {
        return caseService.adminGet(id);
    }

    @PostMapping("/api/admin/cases")
    @ResponseStatus(HttpStatus.CREATED)
    public AdminCase createCase(@Valid @RequestBody CaseForm form) {
        return caseService.create(form);
    }

    @PutMapping("/api/admin/cases/{id}")
    public AdminCase updateCase(@PathVariable Long id, @Valid @RequestBody CaseForm form) {
        return caseService.update(id, form);
    }

    @DeleteMapping("/api/admin/cases/{id}")
    public ResponseEntity<Void> deleteCase(@PathVariable Long id) {
        caseService.delete(id);
        return ResponseEntity.noContent().build();
    }

    @GetMapping("/api/admin/home-cases")
    public List<AdminHomeCase> adminHomeCases(@RequestParam HomeCase.Kind kind) {
        return homeCaseService.adminList(kind);
    }

    @PostMapping("/api/admin/home-cases")
    @ResponseStatus(HttpStatus.CREATED)
    public AdminHomeCase createHomeCase(@Valid @RequestBody HomeCaseForm form) {
        return homeCaseService.create(form);
    }

    @PutMapping("/api/admin/home-cases/order")
    public ResponseEntity<Void> reorderHomeCases(@RequestParam HomeCase.Kind kind,
                                                 @Valid @RequestBody ReorderRequest request) {
        homeCaseService.reorder(kind, request.ids());
        return ResponseEntity.noContent().build();
    }

    @PutMapping("/api/admin/home-cases/{id}")
    public AdminHomeCase updateHomeCase(@PathVariable Long id, @Valid @RequestBody HomeCaseForm form) {
        return homeCaseService.update(id, form);
    }

    @DeleteMapping("/api/admin/home-cases/{id}")
    public ResponseEntity<Void> deleteHomeCase(@PathVariable Long id) {
        homeCaseService.delete(id);
        return ResponseEntity.noContent().build();
    }
}
