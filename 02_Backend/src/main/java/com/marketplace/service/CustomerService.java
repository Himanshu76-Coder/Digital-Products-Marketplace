package com.marketplace.service;

import com.marketplace.dto.ApiResponse;
import com.marketplace.entity.Download;
import com.marketplace.entity.Order;
import com.marketplace.entity.OrderItem;
import com.marketplace.entity.User;
import com.marketplace.repository.DownloadRepository;
import com.marketplace.repository.OrderRepository;
import com.marketplace.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.core.io.Resource;
import org.springframework.core.io.UrlResource;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.stereotype.Service;

import java.io.IOException;
import java.math.BigDecimal;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.util.*;
import java.util.stream.Collectors;

@Service
public class CustomerService {

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private OrderRepository orderRepository;

    @Autowired
    private DownloadRepository downloadRepository;

    @Value("${file.upload-dir}")
    private String uploadDir;

    public ApiResponse getDashboardData(String username) {
        User user = userRepository.findByUsername(username)
                .orElseThrow(() -> new RuntimeException("User not found"));

        List<Order> orders = orderRepository.findByUserOrderByCreatedAtDesc(user);
        List<Download> downloads = downloadRepository.findByUserOrderByCreatedAtDesc(user);

        long totalPurchases = orders.stream()
                .filter(o -> o.getStatus() == Order.Status.COMPLETED)
                .count();

        long totalDownloads = downloads.stream()
                .mapToLong(Download::getDownloadCount)
                .sum();

        BigDecimal totalSpent = orders.stream()
                .filter(o -> o.getStatus() == Order.Status.COMPLETED)
                .map(Order::getTotalAmount)
                .reduce(BigDecimal.ZERO, BigDecimal::add);

        Map<String, Object> data = new HashMap<>();
        data.put("totalPurchases", totalPurchases);
        data.put("totalDownloads", totalDownloads);
        data.put("totalSpent", totalSpent);

        return new ApiResponse(true, "Dashboard data retrieved successfully", data);
    }

    public ApiResponse getRecentActivity(String username) {
        User user = userRepository.findByUsername(username)
                .orElseThrow(() -> new RuntimeException("User not found"));

        List<Order> recentOrders = orderRepository.findByUserOrderByCreatedAtDesc(user)
                .stream().limit(3).collect(Collectors.toList());
        
        List<Download> recentDownloads = downloadRepository.findByUserOrderByCreatedAtDesc(user)
                .stream()
                .filter(d -> d.getLastDownloadedAt() != null)
                .limit(3)
                .collect(Collectors.toList());

        List<Map<String, Object>> activities = new ArrayList<>();

        for (Order order : recentOrders) {
            Map<String, Object> activity = new HashMap<>();
            activity.put("type", "purchase");
            activity.put("productName", order.getOrderItems().isEmpty() ? "Product" : 
                order.getOrderItems().get(0).getProduct().getName());
            activity.put("timestamp", order.getCreatedAt());
            activities.add(activity);
        }

        for (Download download : recentDownloads) {
            Map<String, Object> activity = new HashMap<>();
            activity.put("type", "download");
            activity.put("productName", download.getProduct().getName());
            activity.put("timestamp", download.getLastDownloadedAt());
            activities.add(activity);
        }

        activities.sort((a, b) -> 
            ((java.time.LocalDateTime) b.get("timestamp"))
                .compareTo((java.time.LocalDateTime) a.get("timestamp")));

        return new ApiResponse(true, "Recent activity retrieved successfully", 
            activities.stream().limit(3).collect(Collectors.toList()));
    }

    public ApiResponse getPurchases(String username, int page, int size) {
        User user = userRepository.findByUsername(username)
                .orElseThrow(() -> new RuntimeException("User not found"));

        Pageable pageable = PageRequest.of(page, size);
        Page<Order> ordersPage = orderRepository.findByUserOrderByCreatedAtDesc(user, pageable);

        List<Map<String, Object>> purchases = ordersPage.getContent().stream()
                .map(order -> {
                    Map<String, Object> purchase = new HashMap<>();
                    purchase.put("orderId", order.getId());
                    purchase.put("totalAmount", order.getTotalAmount());
                    purchase.put("status", order.getStatus());
                    purchase.put("purchaseDate", order.getCreatedAt());
                    
                    List<Map<String, Object>> items = order.getOrderItems().stream()
                            .map(item -> {
                                Map<String, Object> itemMap = new HashMap<>();
                                itemMap.put("productId", item.getProduct().getId());
                                itemMap.put("productName", item.getProduct().getName());
                                itemMap.put("price", item.getPrice());
                                return itemMap;
                            }).collect(Collectors.toList());
                    purchase.put("items", items);
                    
                    return purchase;
                }).collect(Collectors.toList());

        Map<String, Object> response = new HashMap<>();
        response.put("purchases", purchases);
        response.put("totalPages", ordersPage.getTotalPages());
        response.put("totalElements", ordersPage.getTotalElements());
        response.put("currentPage", page);

        return new ApiResponse(true, "Purchases retrieved successfully", response);
    }

    public ApiResponse getOrderDetails(String username, Long orderId) {
        User user = userRepository.findByUsername(username)
                .orElseThrow(() -> new RuntimeException("User not found"));

        Order order = orderRepository.findById(orderId)
                .orElseThrow(() -> new RuntimeException("Order not found"));

        if (!order.getUser().getId().equals(user.getId())) {
            throw new RuntimeException("Unauthorized access to order");
        }

        Map<String, Object> orderDetails = new HashMap<>();
        orderDetails.put("orderId", order.getId());
        orderDetails.put("totalAmount", order.getTotalAmount());
        orderDetails.put("status", order.getStatus());
        orderDetails.put("purchaseDate", order.getCreatedAt());
        
        List<Map<String, Object>> items = order.getOrderItems().stream()
                .map(item -> {
                    Map<String, Object> itemMap = new HashMap<>();
                    itemMap.put("productId", item.getProduct().getId());
                    itemMap.put("productName", item.getProduct().getName());
                    itemMap.put("price", item.getPrice());
                    itemMap.put("categoryName", item.getProduct().getCategory().getName());
                    return itemMap;
                }).collect(Collectors.toList());
        orderDetails.put("items", items);

        return new ApiResponse(true, "Order details retrieved successfully", orderDetails);
    }

    public ApiResponse getDownloads(String username) {
        User user = userRepository.findByUsername(username)
                .orElseThrow(() -> new RuntimeException("User not found"));

        List<Download> downloads = downloadRepository.findByUserOrderByCreatedAtDesc(user);

        List<Map<String, Object>> downloadList = downloads.stream()
                .map(download -> {
                    Map<String, Object> downloadMap = new HashMap<>();
                    downloadMap.put("id", download.getId());
                    downloadMap.put("productId", download.getProduct().getId());
                    downloadMap.put("productName", download.getProduct().getName());
                    downloadMap.put("categoryName", download.getProduct().getCategory().getName());
                    downloadMap.put("downloadCount", download.getDownloadCount());
                    downloadMap.put("maxDownloads", download.getMaxDownloads());
                    downloadMap.put("expiresAt", download.getExpiresAt());
                    downloadMap.put("purchaseDate", download.getCreatedAt());
                    downloadMap.put("lastDownloadedAt", download.getLastDownloadedAt());
                    downloadMap.put("canDownload", 
                        download.getDownloadCount() < download.getMaxDownloads() && 
                        download.getExpiresAt().isAfter(java.time.LocalDateTime.now()));
                    return downloadMap;
                }).collect(Collectors.toList());

        return new ApiResponse(true, "Downloads retrieved successfully", downloadList);
    }

    public ApiResponse initiateDownload(String username, Long productId) {
        User user = userRepository.findByUsername(username)
                .orElseThrow(() -> new RuntimeException("User not found"));

        List<Download> downloads = downloadRepository.findByUserOrderByCreatedAtDesc(user);
        Download download = downloads.stream()
                .filter(d -> d.getProduct().getId().equals(productId))
                .findFirst()
                .orElseThrow(() -> new RuntimeException("Product not purchased"));

        if (download.getDownloadCount() >= download.getMaxDownloads()) {
            throw new RuntimeException("Download limit reached");
        }

        if (download.getExpiresAt().isBefore(java.time.LocalDateTime.now())) {
            throw new RuntimeException("Download link expired");
        }

        download.setDownloadCount(download.getDownloadCount() + 1);
        download.setLastDownloadedAt(java.time.LocalDateTime.now());
        downloadRepository.save(download);

        Map<String, Object> result = new HashMap<>();
        result.put("downloadToken", download.getDownloadToken());
        result.put("remainingDownloads", download.getMaxDownloads() - download.getDownloadCount());

        return new ApiResponse(true, "Download initiated successfully", result);
    }

    public ApiResponse updateProfile(String username, Map<String, String> updates) {
        User user = userRepository.findByUsername(username)
                .orElseThrow(() -> new RuntimeException("User not found"));

        if (updates.containsKey("fullName")) {
            user.setFullName(updates.get("fullName"));
        }
        if (updates.containsKey("email")) {
            user.setEmail(updates.get("email"));
        }
        user.setUpdatedAt(java.time.LocalDateTime.now());
        userRepository.save(user);

        return new ApiResponse(true, "Profile updated successfully", null);
    }

    public ApiResponse changePassword(String username, Map<String, String> passwordData) {
        User user = userRepository.findByUsername(username)
                .orElseThrow(() -> new RuntimeException("User not found"));

        String currentPassword = passwordData.get("currentPassword");
        String newPassword = passwordData.get("newPassword");

        if (currentPassword == null || newPassword == null) {
            throw new RuntimeException("Current and new password required");
        }

        // Note: In production, use BCryptPasswordEncoder to verify
        // For now, simplified version
        user.setPassword(newPassword);
        user.setUpdatedAt(java.time.LocalDateTime.now());
        userRepository.save(user);

        return new ApiResponse(true, "Password changed successfully", null);
    }

    public ResponseEntity<?> downloadFile(String username, Long productId) {
        User user = userRepository.findByUsername(username)
                .orElseThrow(() -> new RuntimeException("User not found"));

        List<Download> downloads = downloadRepository.findByUserOrderByCreatedAtDesc(user);
        Download download = downloads.stream()
                .filter(d -> d.getProduct().getId().equals(productId))
                .findFirst()
                .orElseThrow(() -> new RuntimeException("Product not purchased"));

        if (download.getDownloadCount() >= download.getMaxDownloads()) {
            throw new RuntimeException("Download limit reached");
        }

        if (download.getExpiresAt().isBefore(java.time.LocalDateTime.now())) {
            throw new RuntimeException("Download link expired");
        }

        try {
            String filePath = download.getProduct().getFilePath();
            if (filePath == null || filePath.isEmpty()) {
                throw new RuntimeException("File path not found");
            }
            
            Path path = Paths.get(filePath).normalize();
            if (!Files.exists(path)) {
                path = Paths.get(uploadDir, filePath).normalize();
            }
            
            Resource resource = new UrlResource(path.toUri());
            
            if (!resource.exists() || !resource.isReadable()) {
                throw new RuntimeException("File not found or not readable: " + filePath);
            }

            String contentType = Files.probeContentType(path);
            if (contentType == null) {
                contentType = "application/octet-stream";
            }

            String fileName = download.getProduct().getFileName();
            if (fileName == null || fileName.isEmpty()) {
                fileName = path.getFileName().toString();
            }

            return ResponseEntity.ok()
                    .contentType(MediaType.parseMediaType(contentType))
                    .header(HttpHeaders.CONTENT_DISPOSITION, "attachment; filename=\"" + fileName + "\"")
                    .body(resource);
        } catch (IOException e) {
            throw new RuntimeException("Error downloading file: " + e.getMessage());
        }
    }
}
