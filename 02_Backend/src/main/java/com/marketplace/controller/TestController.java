package com.marketplace.controller;

import com.marketplace.dto.ApiResponse;
import com.marketplace.entity.User;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/test")
public class TestController {

    @GetMapping("/auth")
    public ResponseEntity<?> testAuth(Authentication authentication) {
        try {
            if (authentication == null) {
                return ResponseEntity.ok(new ApiResponse(false, "No authentication found"));
            }

            User user = (User) authentication.getPrincipal();
            return ResponseEntity.ok(new ApiResponse(true, "Authentication successful",
                    "User: " + user.getUsername() + ", Role: " + user.getRole() + ", Status: " + user.getStatus()));
        } catch (Exception e) {
            return ResponseEntity.ok(new ApiResponse(false, "Auth error: " + e.getMessage()));
        }
    }
}