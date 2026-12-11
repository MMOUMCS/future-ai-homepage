package com.futureai.homepage.popup;

import com.futureai.homepage.common.api.ReorderRequest;
import com.futureai.homepage.popup.PopupResponses.AdminPopup;
import com.futureai.homepage.popup.PopupResponses.PublicPopup;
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
public class PopupController {

    private final PopupService service;

    public PopupController(PopupService service) {
        this.service = service;
    }

    @GetMapping("/api/public/popups")
    public List<PublicPopup> publicList() {
        return service.publicList();
    }

    @GetMapping("/api/admin/popups")
    public List<AdminPopup> adminList() {
        return service.adminList();
    }

    @PostMapping("/api/admin/popups")
    @ResponseStatus(HttpStatus.CREATED)
    public AdminPopup create(@Valid @RequestBody PopupForm form) {
        return service.create(form);
    }

    @PutMapping("/api/admin/popups/order")
    public ResponseEntity<Void> reorder(@Valid @RequestBody ReorderRequest request) {
        service.reorder(request.ids());
        return ResponseEntity.noContent().build();
    }

    @PutMapping("/api/admin/popups/{id}")
    public AdminPopup update(@PathVariable Long id, @Valid @RequestBody PopupForm form) {
        return service.update(id, form);
    }

    @DeleteMapping("/api/admin/popups/{id}")
    public ResponseEntity<Void> delete(@PathVariable Long id) {
        service.delete(id);
        return ResponseEntity.noContent().build();
    }
}
