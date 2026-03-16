package com.marketplace.repository;

import com.marketplace.entity.Download;
import com.marketplace.entity.User;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface DownloadRepository extends JpaRepository<Download, Long> {
    Optional<Download> findByDownloadToken(String downloadToken);
    List<Download> findByUser(User user);
    List<Download> findByUserOrderByCreatedAtDesc(User user);
    void deleteByProductId(Long productId);
}