package com.marketplace.service;

import com.marketplace.dto.ProductRequest;
import com.marketplace.entity.Category;
import com.marketplace.entity.Product;
import com.marketplace.entity.User;
import com.marketplace.repository.CategoryRepository;
import com.marketplace.repository.DownloadRepository;
import com.marketplace.repository.ProductRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.util.List;
import java.util.Set;
import java.util.UUID;

@Service
public class ProductService {

    private static final Logger logger = LoggerFactory.getLogger(ProductService.class);
    private static final Set<String> ALLOWED_EXTENSIONS = Set.of("pdf", "zip", "rar", "doc", "docx", "txt");

    @Autowired
    private ProductRepository productRepository;

    @Autowired
    private CategoryRepository categoryRepository;

    @Autowired
    private DownloadRepository downloadRepository;

    @Value("${file.upload-dir}")
    private String uploadDir;

    public Page<Product> getAllProducts(Pageable pageable) {
        return productRepository.findByStatus(Product.Status.APPROVED, pageable);
    }

    public Page<Product> getProductsByCategory(Long categoryId, Pageable pageable) {
        return productRepository.findByCategoryIdAndStatus(categoryId, Product.Status.APPROVED, pageable);
    }

    public Page<Product> searchProducts(String keyword, Pageable pageable) {
        return productRepository.findByStatusAndKeyword(Product.Status.APPROVED, keyword, pageable);
    }

    public List<Product> getFeaturedProducts() {
        return productRepository.findTop8ByStatusOrderByCreatedAtDesc(Product.Status.APPROVED);
    }

    public Product getProductById(Long id) {
        return productRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Product not found"));
    }

    public Page<Product> getSellerProducts(User seller, Pageable pageable) {
        return productRepository.findBySellerId(seller.getId(), pageable);
    }

    public Product createProduct(ProductRequest request, MultipartFile file, MultipartFile image, User seller) {
        try {
            // Validate file type on the backend
            if (file != null && !file.isEmpty()) {
                String ext = getFileExtension(file.getOriginalFilename());
                if (!ALLOWED_EXTENSIONS.contains(ext)) {
                    throw new RuntimeException("File type not allowed: " + ext + ". Allowed: " + ALLOWED_EXTENSIONS);
                }
            }

            Category category = categoryRepository.findById(request.getCategoryId())
                    .orElseThrow(() -> new RuntimeException("Category not found"));

            Product product = new Product();
            product.setName(request.getName());
            product.setDescription(request.getDescription());
            product.setPrice(request.getPrice());
            product.setCategory(category);
            product.setSeller(seller);

            // Save files
            if (file != null && !file.isEmpty()) {
                String fileName = saveFile(file);
                product.setFilePath(uploadDir + fileName);
                product.setFileName(file.getOriginalFilename());
                product.setFileSize(file.getSize());
                product.setFileType(getFileExtension(file.getOriginalFilename()));
            }

            if (image != null && !image.isEmpty()) {
                String imageName = saveFile(image);
                product.setImageUrl("/api/files/" + imageName);
            }

            return productRepository.save(product);
        } catch (IOException e) {
            logger.error("Failed to save files for product: {}", request.getName(), e);
            throw new RuntimeException("Failed to save files", e);
        }
    }

    public Product updateProduct(Long id, ProductRequest request, User seller) {
        Product product = productRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Product not found"));

        if (!product.getSeller().getId().equals(seller.getId())) {
            throw new RuntimeException("Unauthorized to update this product");
        }

        Category category = categoryRepository.findById(request.getCategoryId())
                .orElseThrow(() -> new RuntimeException("Category not found"));

        product.setName(request.getName());
        product.setDescription(request.getDescription());
        product.setPrice(request.getPrice());
        product.setCategory(category);

        return productRepository.save(product);
    }

    @Transactional
    public void deleteProduct(Long id, User seller) {
        Product product = productRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Product not found"));

        if (!product.getSeller().getId().equals(seller.getId())) {
            throw new RuntimeException("Unauthorized to delete this product");
        }

        // Delete related downloads first
        downloadRepository.deleteByProductId(id);

        // Then delete the product
        productRepository.delete(product);
    }

    private String saveFile(MultipartFile file) throws IOException {
        String fileName = UUID.randomUUID().toString() + "_" + file.getOriginalFilename();
        Path uploadPath = Paths.get(uploadDir);

        if (!Files.exists(uploadPath)) {
            Files.createDirectories(uploadPath);
        }

        Path filePath = uploadPath.resolve(fileName);
        Files.copy(file.getInputStream(), filePath);

        return fileName;
    }

    private String getFileExtension(String fileName) {
        if (fileName == null || fileName.lastIndexOf(".") == -1) {
            return "";
        }
        return fileName.substring(fileName.lastIndexOf(".") + 1).toLowerCase();
    }
}