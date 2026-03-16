package com.marketplace.controller;

import com.marketplace.dto.ApiResponse;
import com.marketplace.dto.ProductRequest;
import com.marketplace.entity.Product;
import com.marketplace.entity.User;
import com.marketplace.service.ProductService;
import jakarta.validation.Valid;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;
import java.util.List;
import java.util.Set;

@RestController
@RequestMapping("/products")
public class ProductController {

    private static final Set<String> ALLOWED_SORT_FIELDS = Set.of("createdAt", "price", "name", "downloadCount");

    @Autowired
    private ProductService productService;

    @GetMapping
    public ResponseEntity<?> getAllProducts(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "12") int size,
            @RequestParam(defaultValue = "createdAt") String sortBy,
            @RequestParam(defaultValue = "desc") String sortDir) {

        String safeSortBy = ALLOWED_SORT_FIELDS.contains(sortBy) ? sortBy : "createdAt";
        Sort sort = sortDir.equalsIgnoreCase("desc") ? Sort.by(safeSortBy).descending()
                : Sort.by(safeSortBy).ascending();
        Pageable pageable = PageRequest.of(page, size, sort);

        Page<Product> products = productService.getAllProducts(pageable);
        return ResponseEntity.ok(new ApiResponse(true, "Products retrieved successfully", products));
    }

    @GetMapping("/category/{categoryId}")
    public ResponseEntity<?> getProductsByCategory(
            @PathVariable Long categoryId,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "12") int size) {

        Pageable pageable = PageRequest.of(page, size, Sort.by("createdAt").descending());
        Page<Product> products = productService.getProductsByCategory(categoryId, pageable);
        return ResponseEntity.ok(new ApiResponse(true, "Products retrieved successfully", products));
    }

    @GetMapping("/search")
    public ResponseEntity<?> searchProducts(
            @RequestParam String keyword,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "12") int size) {

        Pageable pageable = PageRequest.of(page, size, Sort.by("createdAt").descending());
        Page<Product> products = productService.searchProducts(keyword, pageable);
        return ResponseEntity.ok(new ApiResponse(true, "Search results retrieved successfully", products));
    }

    @GetMapping("/featured")
    public ResponseEntity<?> getFeaturedProducts() {
        List<Product> products = productService.getFeaturedProducts();
        return ResponseEntity.ok(new ApiResponse(true, "Featured products retrieved successfully", products));
    }

    @GetMapping("/{id}")
    public ResponseEntity<?> getProductById(@PathVariable Long id) {
        try {
            Product product = productService.getProductById(id);
            return ResponseEntity.ok(new ApiResponse(true, "Product retrieved successfully", product));
        } catch (RuntimeException e) {
            return ResponseEntity.notFound().build();
        }
    }

    @PostMapping
    @PreAuthorize("hasRole('SELLER') or hasRole('ADMIN')")
    public ResponseEntity<?> createProduct(
            @Valid @ModelAttribute ProductRequest request,
            @RequestParam("file") MultipartFile file,
            @RequestParam(value = "image", required = false) MultipartFile image,
            Authentication authentication) {

        System.out.println("=== CREATE PRODUCT ENDPOINT CALLED ===");
        System.out.println("Request: " + request.getName());
        System.out.println("File: " + (file != null ? file.getOriginalFilename() : "null"));

        try {
            User seller = (User) authentication.getPrincipal();
            System.out.println("Seller: " + seller.getUsername() + ", Role: " + seller.getRole());

            // Check if seller is approved
            if (seller.getRole() == User.Role.SELLER && seller.getStatus() != User.Status.ACTIVE) {
                return ResponseEntity.badRequest()
                        .body(new ApiResponse(false,
                                "Your seller account is pending admin approval. Please wait for approval before adding products."));
            }

            Product product = productService.createProduct(request, file, image, seller);
            return ResponseEntity.ok(new ApiResponse(true, "Product created successfully", product));
        } catch (RuntimeException e) {
            System.err.println("Product creation error: " + e.getMessage());
            e.printStackTrace();
            return ResponseEntity.badRequest()
                    .body(new ApiResponse(false, "Failed to create product: " + e.getMessage()));
        }
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasRole('SELLER') or hasRole('ADMIN')")
    public ResponseEntity<?> updateProduct(
            @PathVariable Long id,
            @Valid @RequestBody ProductRequest request,
            Authentication authentication) {

        try {
            User seller = (User) authentication.getPrincipal();
            Product product = productService.updateProduct(id, request, seller);
            return ResponseEntity.ok(new ApiResponse(true, "Product updated successfully", product));
        } catch (RuntimeException e) {
            return ResponseEntity.badRequest()
                    .body(new ApiResponse(false, "Failed to update product: " + e.getMessage()));
        }
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasRole('SELLER') or hasRole('ADMIN')")
    public ResponseEntity<?> deleteProduct(@PathVariable Long id, Authentication authentication) {
        try {
            User seller = (User) authentication.getPrincipal();
            productService.deleteProduct(id, seller);
            return ResponseEntity.ok(new ApiResponse(true, "Product deleted successfully"));
        } catch (RuntimeException e) {
            return ResponseEntity.badRequest()
                    .body(new ApiResponse(false, "Failed to delete product: " + e.getMessage()));
        }
    }

    @GetMapping("/my-products")
    @PreAuthorize("hasRole('SELLER') or hasRole('ADMIN')")
    public ResponseEntity<?> getMyProducts(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size,
            Authentication authentication) {

        User seller = (User) authentication.getPrincipal();

        // Check if seller is approved
        if (seller.getRole() == User.Role.SELLER && seller.getStatus() != User.Status.ACTIVE) {
            return ResponseEntity.badRequest()
                    .body(new ApiResponse(false, "Your seller account is pending admin approval."));
        }

        Pageable pageable = PageRequest.of(page, size, Sort.by("createdAt").descending());
        Page<Product> products = productService.getSellerProducts(seller, pageable);
        return ResponseEntity.ok(new ApiResponse(true, "Your products retrieved successfully", products));
    }
}