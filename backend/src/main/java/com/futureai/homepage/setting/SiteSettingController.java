package com.futureai.homepage.setting;

import jakarta.validation.Valid;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/admin/settings")
public class SiteSettingController {

    private final SiteSettingService service;

    public SiteSettingController(SiteSettingService service) {
        this.service = service;
    }

    @GetMapping
    public SiteSettingForm get() {
        return service.get();
    }

    @PutMapping
    public SiteSettingForm update(@Valid @RequestBody SiteSettingForm form) {
        return service.update(form);
    }
}
