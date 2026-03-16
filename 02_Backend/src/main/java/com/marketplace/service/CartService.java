package com.marketplace.service;

import com.marketplace.entity.Cart;
import com.marketplace.entity.Product;
import com.marketplace.entity.User;
import com.marketplace.repository.CartRepository;
import com.marketplace.repository.ProductRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
public class CartService {

    @Autowired
    private CartRepository cartRepository;

    @Autowired
    private ProductRepository productRepository;

    public List<Cart> getCartItems(User user) {
        return cartRepository.findByUser(user);
    }

    public Cart addToCart(User user, Long productId) {
        Product product = productRepository.findById(productId)
                .orElseThrow(() -> new RuntimeException("Product not found"));

        // Check if item already exists in cart
        if (cartRepository.findByUserAndProduct(user, product).isPresent()) {
            throw new RuntimeException("Product already in cart");
        }

        Cart cartItem = new Cart(user, product);
        return cartRepository.save(cartItem);
    }

    @Transactional
    public void removeFromCart(User user, Long productId) {
        Product product = productRepository.findById(productId)
                .orElseThrow(() -> new RuntimeException("Product not found"));

        cartRepository.deleteByUserAndProduct(user, product);
    }

    @Transactional
    public void clearCart(User user) {
        cartRepository.deleteByUser(user);
    }
}