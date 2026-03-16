package com.marketplace.controller;

import com.marketplace.dto.ApiResponse;
import com.marketplace.entity.User;
import com.marketplace.repository.OrderRepository;
import com.marketplace.repository.UserRepository;
import com.marketplace.repository.ProductRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.Map;

@RestController
@RequestMapping("/admin")
@PreAuthorize("hasRole('ADMIN')")
public class AdminController {

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private ProductRepository productRepository;

    @Autowired
    private com.marketplace.repository.CategoryRepository categoryRepository;

    @Autowired
    private com.marketplace.service.ProductService productService;

    @Autowired
    private OrderRepository orderRepository;

    @GetMapping("/stats")
    public ResponseEntity<?> getStats() {
        Map<String, Object> stats = new HashMap<>();
        stats.put("totalUsers", userRepository.count());
        stats.put("totalProducts", productRepository.count());
        stats.put("pendingProducts", productRepository.countByStatus(com.marketplace.entity.Product.Status.PENDING));
        stats.put("pendingSellers", userRepository.countByRoleAndStatus(User.Role.SELLER, User.Status.PENDING));
        stats.put("activeSellers", userRepository.countByRoleAndStatus(User.Role.SELLER, User.Status.ACTIVE));
        return ResponseEntity.ok(new ApiResponse(true, "Stats retrieved successfully", stats));
    }

    @GetMapping("/analytics")
    public ResponseEntity<?> getAnalytics() {
        Map<String, Object> analytics = new HashMap<>();
        analytics.put("totalOrders", orderRepository.count());
        analytics.put("totalSales", orderRepository.sumTotalAmount() != null ? orderRepository.sumTotalAmount() : 0);
        analytics.put("totalProducts", productRepository.count());
        analytics.put("approvedProducts",
                productRepository.countByStatus(com.marketplace.entity.Product.Status.APPROVED));
        analytics.put("pendingProducts",
                productRepository.countByStatus(com.marketplace.entity.Product.Status.PENDING));
        analytics.put("totalUsers", userRepository.count());
        analytics.put("totalCustomers", userRepository.countByRole(User.Role.CUSTOMER));
        analytics.put("totalSellers", userRepository.countByRole(User.Role.SELLER));
        analytics.put("activeSellers", userRepository.countByRoleAndStatus(User.Role.SELLER, User.Status.ACTIVE));
        return ResponseEntity.ok(new ApiResponse(true, "Analytics retrieved successfully", analytics));
    }

    @GetMapping("/categories")
    public ResponseEntity<?> getAllCategories() {
        return ResponseEntity.ok(new ApiResponse(true, "Categories retrieved successfully",
                categoryRepository.findAll()));
    }

    @PostMapping("/categories")
    public ResponseEntity<?> createCategory(@RequestBody com.marketplace.entity.Category category) {
        try {
            com.marketplace.entity.Category saved = categoryRepository.save(category);
            return ResponseEntity.ok(new ApiResponse(true, "Category created successfully", saved));
        } catch (Exception e) {
            return ResponseEntity.badRequest()
                    .body(new ApiResponse(false, "Failed to create category: " + e.getMessage()));
        }
    }

    @PutMapping("/categories/{id}")
    public ResponseEntity<?> updateCategory(@PathVariable Long id,
            @RequestBody com.marketplace.entity.Category category) {
        try {
            com.marketplace.entity.Category existing = categoryRepository.findById(id)
                    .orElseThrow(() -> new RuntimeException("Category not found"));
            existing.setName(category.getName());
            existing.setDescription(category.getDescription());
            categoryRepository.save(existing);
            return ResponseEntity.ok(new ApiResponse(true, "Category updated successfully"));
        } catch (Exception e) {
            return ResponseEntity.badRequest()
                    .body(new ApiResponse(false, "Failed to update category: " + e.getMessage()));
        }
    }

    @DeleteMapping("/categories/{id}")
    public ResponseEntity<?> deleteCategory(@PathVariable Long id) {
        try {
            categoryRepository.deleteById(id);
            return ResponseEntity.ok(new ApiResponse(true, "Category deleted successfully"));
        } catch (Exception e) {
            return ResponseEntity.badRequest()
                    .body(new ApiResponse(false, "Failed to delete category: " + e.getMessage()));
        }
    }

    @GetMapping("/users")
    public ResponseEntity<?> getAllUsers(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size,
            @RequestParam(required = false) String role,
            @RequestParam(required = false) String status,
            @RequestParam(required = false) String search) {

        Pageable pageable = PageRequest.of(page, size, Sort.by("createdAt").descending());
        Page<User> users;

        if (role != null && !role.isEmpty() && status != null && !status.isEmpty()) {
            users = userRepository.findByRoleAndStatus(User.Role.valueOf(role), User.Status.valueOf(status), pageable);
        } else if (role != null && !role.isEmpty()) {
            users = userRepository.findByRole(User.Role.valueOf(role), pageable);
        } else if (status != null && !status.isEmpty()) {
            users = userRepository.findByStatus(User.Status.valueOf(status), pageable);
        } else if (search != null && !search.isEmpty()) {
            users = userRepository.findByFullNameContainingIgnoreCaseOrEmailContainingIgnoreCase(search, search,
                    pageable);
        } else {
            users = userRepository.findAll(pageable);
        }

        return ResponseEntity.ok(new ApiResponse(true, "Users retrieved successfully", users));
    }

    @GetMapping("/users/pending")
    public ResponseEntity<?> getPendingSellers(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size) {

        Pageable pageable = PageRequest.of(page, size, Sort.by("createdAt").descending());
        Page<User> users = userRepository.findByRoleAndStatus(User.Role.SELLER, User.Status.PENDING, pageable);
        return ResponseEntity.ok(new ApiResponse(true, "Pending sellers retrieved successfully", users));
    }

    @GetMapping("/users/recent")
    public ResponseEntity<?> getRecentUsers(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size) {

        Pageable pageable = PageRequest.of(page, size);
        Page<User> users = userRepository.findTop10ByOrderByCreatedAtDesc(pageable);
        return ResponseEntity.ok(new ApiResponse(true, "Recent users retrieved successfully", users));
    }

    @PutMapping("/users/{id}/approve")
    public ResponseEntity<?> approveSeller(@PathVariable Long id) {
        try {
            User user = userRepository.findById(id)
                    .orElseThrow(() -> new RuntimeException("User not found"));

            if (user.getRole() != User.Role.SELLER) {
                return ResponseEntity.badRequest()
                        .body(new ApiResponse(false, "Only sellers can be approved"));
            }

            user.setStatus(User.Status.ACTIVE);
            userRepository.save(user);

            return ResponseEntity.ok(new ApiResponse(true, "Seller approved successfully"));
        } catch (RuntimeException e) {
            return ResponseEntity.badRequest()
                    .body(new ApiResponse(false, "Failed to approve seller: " + e.getMessage()));
        }
    }

    @PutMapping("/users/{id}/reject")
    public ResponseEntity<?> rejectSeller(@PathVariable Long id) {
        try {
            User user = userRepository.findById(id)
                    .orElseThrow(() -> new RuntimeException("User not found"));

            if (user.getRole() != User.Role.SELLER) {
                return ResponseEntity.badRequest()
                        .body(new ApiResponse(false, "Only sellers can be rejected"));
            }

            user.setStatus(User.Status.BLOCKED);
            userRepository.save(user);

            return ResponseEntity.ok(new ApiResponse(true, "Seller rejected successfully"));
        } catch (RuntimeException e) {
            return ResponseEntity.badRequest()
                    .body(new ApiResponse(false, "Failed to reject seller: " + e.getMessage()));
        }
    }

    @PutMapping("/users/{id}/block")
    public ResponseEntity<?> blockUser(@PathVariable Long id) {
        try {
            User user = userRepository.findById(id)
                    .orElseThrow(() -> new RuntimeException("User not found"));

            user.setStatus(User.Status.BLOCKED);
            userRepository.save(user);

            return ResponseEntity.ok(new ApiResponse(true, "User blocked successfully"));
        } catch (RuntimeException e) {
            return ResponseEntity.badRequest()
                    .body(new ApiResponse(false, "Failed to block user: " + e.getMessage()));
        }
    }

    @PutMapping("/users/{id}/activate")
    public ResponseEntity<?> activateUser(@PathVariable Long id) {
        try {
            User user = userRepository.findById(id)
                    .orElseThrow(() -> new RuntimeException("User not found"));

            user.setStatus(User.Status.ACTIVE);
            userRepository.save(user);

            return ResponseEntity.ok(new ApiResponse(true, "User activated successfully"));
        } catch (RuntimeException e) {
            return ResponseEntity.badRequest()
                    .body(new ApiResponse(false, "Failed to activate user: " + e.getMessage()));
        }
    }

    @GetMapping("/products")
    public ResponseEntity<?> getAllProducts(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size,
            @RequestParam(required = false) String status,
            @RequestParam(required = false) String search) {

        Pageable pageable = PageRequest.of(page, size, Sort.by("createdAt").descending());
        Page<com.marketplace.entity.Product> products;

        if (status != null && !status.isEmpty() && search != null && !search.isEmpty()) {
            products = productRepository.findByStatusAndKeyword(
                    com.marketplace.entity.Product.Status.valueOf(status), search, pageable);
        } else if (status != null && !status.isEmpty()) {
            products = productRepository.findByStatus(
                    com.marketplace.entity.Product.Status.valueOf(status), pageable);
        } else if (search != null && !search.isEmpty()) {
            products = productRepository.findByNameContainingIgnoreCaseOrDescriptionContainingIgnoreCase(
                    search, search, pageable);
        } else {
            products = productRepository.findAll(pageable);
        }

        return ResponseEntity.ok(new ApiResponse(true, "Products retrieved successfully", products));
    }

    @PutMapping("/products/{id}/approve")
    public ResponseEntity<?> approveProduct(@PathVariable Long id) {
        try {
            com.marketplace.entity.Product product = productRepository.findById(id)
                    .orElseThrow(() -> new RuntimeException("Product not found"));

            product.setStatus(com.marketplace.entity.Product.Status.APPROVED);
            productRepository.save(product);

            return ResponseEntity.ok(new ApiResponse(true, "Product approved successfully"));
        } catch (RuntimeException e) {
            return ResponseEntity.badRequest()
                    .body(new ApiResponse(false, "Failed to approve product: " + e.getMessage()));
        }
    }

    @PutMapping("/products/{id}/block")
    public ResponseEntity<?> blockProduct(@PathVariable Long id) {
        try {
            com.marketplace.entity.Product product = productRepository.findById(id)
                    .orElseThrow(() -> new RuntimeException("Product not found"));

            product.setStatus(com.marketplace.entity.Product.Status.BLOCKED);
            productRepository.save(product);

            return ResponseEntity.ok(new ApiResponse(true, "Product blocked successfully"));
        } catch (RuntimeException e) {
            return ResponseEntity.badRequest()
                    .body(new ApiResponse(false, "Failed to block product: " + e.getMessage()));
        }
    }

    @DeleteMapping("/products/{id}")
    public ResponseEntity<?> deleteProduct(@PathVariable Long id) {
        try {
            com.marketplace.entity.Product product = productRepository.findById(id)
                    .orElseThrow(() -> new RuntimeException("Product not found"));

            // Use ProductService to handle cascading delete
            productService.deleteProduct(id, product.getSeller());
            return ResponseEntity.ok(new ApiResponse(true, "Product deleted successfully"));
        } catch (RuntimeException e) {
            return ResponseEntity.badRequest()
                    .body(new ApiResponse(false, "Failed to delete product: " + e.getMessage()));
        }
    }
}