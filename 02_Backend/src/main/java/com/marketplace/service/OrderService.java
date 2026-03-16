package com.marketplace.service;

import com.marketplace.dto.ApiResponse;
import com.marketplace.entity.*;
import com.marketplace.repository.*;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;
import java.util.UUID;

@Service
public class OrderService {

    @Autowired
    private OrderRepository orderRepository;

    @Autowired
    private CartRepository cartRepository;

    @Autowired
    private OrderItemRepository orderItemRepository;

    @Autowired
    private DownloadRepository downloadRepository;

    @Transactional
    public ApiResponse placeOrder(User user) {
        List<Cart> cartItems = cartRepository.findByUser(user);
        
        if (cartItems.isEmpty()) {
            throw new RuntimeException("Cart is empty");
        }

        BigDecimal totalAmount = cartItems.stream()
                .map(cart -> cart.getProduct().getPrice())
                .reduce(BigDecimal.ZERO, BigDecimal::add);

        Order order = new Order(user, totalAmount);
        order.setStatus(Order.Status.COMPLETED);
        order.setUpdatedAt(LocalDateTime.now());
        order = orderRepository.save(order);

        for (Cart cartItem : cartItems) {
            OrderItem orderItem = new OrderItem(order, cartItem.getProduct(), cartItem.getProduct().getPrice());
            orderItemRepository.save(orderItem);

            String downloadToken = UUID.randomUUID().toString();
            Download download = new Download(user, cartItem.getProduct(), order, downloadToken);
            downloadRepository.save(download);
        }

        cartRepository.deleteByUser(user);

        return new ApiResponse(true, "Order placed successfully", order.getId());
    }
}
