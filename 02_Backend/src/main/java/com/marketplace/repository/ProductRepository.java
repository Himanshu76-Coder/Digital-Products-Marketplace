package com.marketplace.repository;

import com.marketplace.entity.Product;
import com.marketplace.entity.User;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface ProductRepository extends JpaRepository<Product, Long> {
    Page<Product> findByStatus(Product.Status status, Pageable pageable);
    Page<Product> findByCategoryIdAndStatus(Long categoryId, Product.Status status, Pageable pageable);
    Page<Product> findBySellerAndStatus(User seller, Product.Status status, Pageable pageable);
    Page<Product> findBySellerId(Long sellerId, Pageable pageable);
    Page<Product> findByNameContainingIgnoreCaseOrDescriptionContainingIgnoreCase(String name, String description, Pageable pageable);
    List<Product> findTop8ByStatusOrderByCreatedAtDesc(Product.Status status);
    long countBySellerId(Long sellerId);
    long countBySellerIdAndStatus(Long sellerId, Product.Status status);
    long countByStatus(Product.Status status);
    
    @Query("SELECT p FROM Product p WHERE p.status = :status AND " +
           "(LOWER(p.name) LIKE LOWER(CONCAT('%', :keyword, '%')) OR " +
           "LOWER(p.description) LIKE LOWER(CONCAT('%', :keyword, '%')))")
    Page<Product> findByStatusAndKeyword(@Param("status") Product.Status status, 
                                       @Param("keyword") String keyword, 
                                       Pageable pageable);
                                       
    @Query("SELECT COALESCE(SUM(p.downloadCount), 0) FROM Product p WHERE p.seller.id = :sellerId")
    Long sumDownloadsBySellerId(@Param("sellerId") Long sellerId);
}