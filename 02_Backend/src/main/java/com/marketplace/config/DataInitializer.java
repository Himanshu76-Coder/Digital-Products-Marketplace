package com.marketplace.config;

import com.marketplace.entity.Category;
import com.marketplace.repository.CategoryRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.CommandLineRunner;
import org.springframework.stereotype.Component;

@Component
public class DataInitializer implements CommandLineRunner {

    @Autowired
    private CategoryRepository categoryRepository;

    @Override
    public void run(String... args) throws Exception {
        // Initialize categories if they don't exist
        if (categoryRepository.count() == 0) {
            categoryRepository.save(new Category("E-Books", "Digital books, guides, and PDF publications"));
            categoryRepository.save(new Category("Images", "Stock photos, illustrations, and digital images"));
            categoryRepository.save(new Category("Audio Files", "Music tracks, sound effects, and audio recordings"));
            categoryRepository.save(new Category("Graphics", "Design assets such as icons, banners, and templates"));
            
            System.out.println("Default categories initialized successfully!");
        }
    }
}