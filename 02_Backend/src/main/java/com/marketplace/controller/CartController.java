package com.marketplace.controller;

import com.marketplace.dto.ApiResponse;
import com.marketplace.entity.Cart;
import com.marketplace.entity.User;
import com.marketplace.service.CartService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/cart")
@PreAuthorize("hasRole('CUSTOMER') or hasRole('SELLER') or hasRole('ADMIN')")
public class CartController {

    @Autowired
    private CartService cartService;

    @GetMapping
    public ResponseEntity<?> getCartItems(Authentication authentication) {
        User user = (User) authentication.getPrincipal();
        List<Cart> cartItems = cartService.getCartItems(user);
        return ResponseEntity.ok(new ApiResponse(true, "Cart items retrieved successfully", cartItems));
    }

    @PostMapping("/add/{productId}")
    public ResponseEntity<?> addToCart(@PathVariable Long productId, Authentication authentication) {
        try {
            User user = (User) authentication.getPrincipal();
            Cart cartItem = cartService.addToCart(user, productId);
            return ResponseEntity.ok(new ApiResponse(true, "Product added to cart successfully", cartItem));
        } catch (RuntimeException e) {
            return ResponseEntity.badRequest()
                    .body(new ApiResponse(false, e.getMessage()));
        }
    }

    @DeleteMapping("/remove/{productId}")
    public ResponseEntity<?> removeFromCart(@PathVariable Long productId, Authentication authentication) {
        try {
            User user = (User) authentication.getPrincipal();
            cartService.removeFromCart(user, productId);
            return ResponseEntity.ok(new ApiResponse(true, "Product removed from cart successfully"));
        } catch (RuntimeException e) {
            return ResponseEntity.badRequest()
                    .body(new ApiResponse(false, e.getMessage()));
        }
    }

    @DeleteMapping("/clear")
    public ResponseEntity<?> clearCart(Authentication authentication) {
        User user = (User) authentication.getPrincipal();
        cartService.clearCart(user);
        return ResponseEntity.ok(new ApiResponse(true, "Cart cleared successfully"));
    }
}