package com.futureai.homepage.section;

import com.futureai.homepage.section.PageSectionService.AdminSection;
import jakarta.validation.Valid;
import java.util.List;
import java.util.Map;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RestController;
import tools.jackson.databind.node.ObjectNode;

@RestController
public class PageSectionController {

    private final PageSectionService service;

    public PageSectionController(PageSectionService service) {
        this.service = service;
    }

    @GetMapping("/api/public/pages/{pageKey}/sections")
    public Map<String, ObjectNode> publicSections(@PathVariable String pageKey) {
        return service.publicSections(pageKey);
    }

    @GetMapping("/api/admin/pages/{pageKey}/sections")
    public List<AdminSection> adminSections(@PathVariable String pageKey) {
        return service.adminSections(pageKey);
    }

    @PutMapping("/api/admin/pages/{pageKey}/sections/{sectionKey}")
    public AdminSection update(@PathVariable String pageKey, @PathVariable String sectionKey,
                               @Valid @RequestBody SectionUpdateRequest request) {
        return service.update(pageKey, sectionKey, request);
    }
}
