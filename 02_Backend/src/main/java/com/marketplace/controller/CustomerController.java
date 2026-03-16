package com.marketplace.controller;

import com.marketplace.dto.ApiResponse;
import com.marketplace.service.CustomerService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/customer")
public class CustomerController {

    @Autowired
    private CustomerService customerService;

    @GetMapping("/dashboard")
    public ResponseEntity<ApiResponse> getDashboardData(Authentication authentication) {
        String username = authentication.getName();
        return ResponseEntity.ok(customerService.getDashboardData(username));
    }

    @GetMapping("/activity")
    public ResponseEntity<ApiResponse> getRecentActivity(Authentication authentication) {
        String username = authentication.getName();
        return ResponseEntity.ok(customerService.getRecentActivity(username));
    }

    @GetMapping("/purchases")
    public ResponseEntity<ApiResponse> getPurchases(
            Authentication authentication,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size) {
        String username = authentication.getName();
        return ResponseEntity.ok(customerService.getPurchases(username, page, size));
    }

    @GetMapping("/orders/{orderId}")
    public ResponseEntity<ApiResponse> getOrderDetails(
            Authentication authentication,
            @PathVariable Long orderId) {
        String username = authentication.getName();
        return ResponseEntity.ok(customerService.getOrderDetails(username, orderId));
    }

    @GetMapping("/downloads")
    public ResponseEntity<ApiResponse> getDownloads(Authentication authentication) {
        String username = authentication.getName();
        return ResponseEntity.ok(customerService.getDownloads(username));
    }

    @PostMapping("/download/{productId}")
    public ResponseEntity<ApiResponse> downloadProduct(
            Authentication authentication,
            @PathVariable Long productId) {
        String username = authentication.getName();
        return ResponseEntity.ok(customerService.initiateDownload(username, productId));
    }

    @GetMapping("/download-file/{productId}")
    public ResponseEntity<?> downloadFile(
            Authentication authentication,
            @PathVariable Long productId) {
        String username = authentication.getName();
        return customerService.downloadFile(username, productId);
    }

    @PutMapping("/profile")
    public ResponseEntity<ApiResponse> updateProfile(
            Authentication authentication,
            @RequestBody Map<String, String> updates) {
        String username = authentication.getName();
        return ResponseEntity.ok(customerService.updateProfile(username, updates));
    }

    @PutMapping("/password")
    public ResponseEntity<ApiResponse> changePassword(
            Authentication authentication,
            @RequestBody Map<String, String> passwordData) {
        String username = authentication.getName();
        return ResponseEntity.ok(customerService.changePassword(username, passwordData));
    }
}
