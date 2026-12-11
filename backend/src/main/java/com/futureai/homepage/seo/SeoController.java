package com.futureai.homepage.seo;

import com.futureai.homepage.seo.SeoService.AdminSeo;
import com.futureai.homepage.seo.SeoService.PublicSeo;
import com.futureai.homepage.seo.SeoService.SeoForm;
import java.util.List;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RestController;

@RestController
public class SeoController {

    private final SeoService service;

    public SeoController(SeoService service) {
        this.service = service;
    }

    @GetMapping("/api/public/seo/{pageKey}")
    public PublicSeo publicGet(@PathVariable String pageKey) {
        return service.publicGet(pageKey);
    }

    @GetMapping("/api/admin/seo")
    public List<AdminSeo> adminList() {
        return service.adminList();
    }

    @PutMapping("/api/admin/seo/{pageKey}")
    public AdminSeo update(@PathVariable String pageKey, @RequestBody SeoForm form) {
        return service.update(pageKey, form);
    }
}
