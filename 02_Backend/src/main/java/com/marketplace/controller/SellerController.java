package com.marketplace.controller;

import com.marketplace.dto.ApiResponse;
import com.marketplace.entity.Product;
import com.marketplace.entity.User;
import com.marketplace.repository.ProductRepository;
import com.marketplace.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.Map;

@RestController
@RequestMapping("/seller")
@PreAuthorize("hasRole('SELLER')")
public class SellerController {

    @Autowired
    private ProductRepository productRepository;

    @Autowired
    private UserRepository userRepository;

    @GetMapping("/stats")
    public ResponseEntity<?> getSellerStats(Authentication authentication) {
        try {
            User seller = (User) authentication.getPrincipal();

            if (seller.getStatus() != User.Status.ACTIVE) {
                return ResponseEntity.badRequest()
                        .body(new ApiResponse(false, "Your seller account is pending admin approval."));
            }

            Map<String, Object> stats = new HashMap<>();
            stats.put("totalProducts", productRepository.countBySellerId(seller.getId()));
            stats.put("approvedProducts",
                    productRepository.countBySellerIdAndStatus(seller.getId(), Product.Status.APPROVED));
            stats.put("pendingProducts",
                    productRepository.countBySellerIdAndStatus(seller.getId(), Product.Status.PENDING));
            stats.put("totalDownloads", productRepository.sumDownloadsBySellerId(seller.getId()));

            return ResponseEntity.ok(new ApiResponse(true, "Stats retrieved successfully", stats));
        } catch (Exception e) {
            return ResponseEntity.badRequest()
                    .body(new ApiResponse(false, "Failed to get stats: " + e.getMessage()));
        }
    }

    @GetMapping("/products")
    public ResponseEntity<?> getSellerProducts(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size,
            @RequestParam(required = false) String status,
            Authentication authentication) {

        try {
            User seller = (User) authentication.getPrincipal();

            if (seller.getStatus() != User.Status.ACTIVE) {
                return ResponseEntity.badRequest()
                        .body(new ApiResponse(false, "Your seller account is pending admin approval."));
            }

            Pageable pageable = PageRequest.of(page, size, Sort.by("createdAt").descending());
            Page<Product> products;

            if (status != null && !status.isEmpty()) {
                products = productRepository.findBySellerAndStatus(
                        seller, Product.Status.valueOf(status), pageable);
            } else {
                products = productRepository.findBySellerId(seller.getId(), pageable);
            }

            return ResponseEntity.ok(new ApiResponse(true, "Products retrieved successfully", products));
        } catch (Exception e) {
            return ResponseEntity.badRequest()
                    .body(new ApiResponse(false, "Failed to get products: " + e.getMessage()));
        }
    }
}