-- Sample Data for Digital Products Marketplace
USE digital_pm_db;

-- Insert default categories
INSERT INTO categories (name, description) VALUES
('E-Books', 'Digital books, guides, and PDF publications'),
('Images', 'Stock photos, illustrations, and digital images'),
('Audio Files', 'Music tracks, sound effects, and audio recordings'),
('Graphics', 'Design assets such as icons, banners, and templates');

-- Insert default admin user (password: admin123 - should be hashed in production)
INSERT INTO users (username, email, password, full_name, role, status) VALUES
('admin', 'admin@marketplace.com', '$2a$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'System Administrator', 'ADMIN', 'ACTIVE');

-- Insert sample seller
INSERT INTO users (username, email, password, full_name, role, status) VALUES
('seller1', 'seller@example.com', '$2a$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'John Seller', 'SELLER', 'ACTIVE');

-- Insert sample customer
INSERT INTO users (username, email, password, full_name, role, status) VALUES
('customer1', 'customer@example.com', '$2a$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'Jane Customer', 'CUSTOMER', 'ACTIVE');

-- Insert sample products
INSERT INTO products (name, description, price, category_id, image_url, file_path, file_name, file_size, file_type, seller_id, status) VALUES
('Complete Java Guide', 'Comprehensive Java programming guide for beginners to advanced', 29.99, 1, '/images/java-guide.jpg', '/files/java-guide.pdf', 'java-guide.pdf', 5242880, 'pdf', 2, 'APPROVED'),
('Stock Photo Pack', 'High-quality stock photos for commercial use', 19.99, 2, '/images/stock-pack.jpg', '/files/stock-photos.zip', 'stock-photos.zip', 104857600, 'zip', 2, 'APPROVED'),
('Relaxing Music Collection', 'Peaceful background music for meditation', 15.99, 3, '/images/music-collection.jpg', '/files/relaxing-music.zip', 'relaxing-music.zip', 52428800, 'zip', 2, 'APPROVED'),
('Logo Design Templates', 'Professional logo templates for businesses', 39.99, 4, '/images/logo-templates.jpg', '/files/logo-templates.zip', 'logo-templates.zip', 20971520, 'zip', 2, 'APPROVED');


