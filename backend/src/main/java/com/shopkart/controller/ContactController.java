package com.shopkart.controller;

import com.shopkart.dto.AdminDtos.ContactRequest;
import com.shopkart.service.AdminService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/contact")
public class ContactController {

    private final AdminService adminService;

    public ContactController(AdminService adminService) {
        this.adminService = adminService;
    }

    @PostMapping
    public ResponseEntity<Map<String, Object>> submit(@Valid @RequestBody ContactRequest request) {
        var saved = adminService.submitContactInquiry(request);
        return ResponseEntity.status(HttpStatus.CREATED).body(Map.of(
                "id", saved.id(),
                "message", "Thank you for reaching out! Our support team will contact you shortly."
        ));
    }
}
