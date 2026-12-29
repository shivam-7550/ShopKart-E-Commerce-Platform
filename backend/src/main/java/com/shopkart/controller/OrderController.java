package com.shopkart.controller;

import com.shopkart.dto.OrderDtos.*;
import com.shopkart.service.OrderService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/orders")
public class OrderController {

    private final OrderService orderService;

    public OrderController(OrderService orderService) {
        this.orderService = orderService;
    }

    @GetMapping
    public List<OrderDto> myOrders() {
        return orderService.getMyOrders();
    }

    @GetMapping("/{id}")
    public OrderDto getOrder(@PathVariable Long id) {
        return orderService.getMyOrderById(id);
    }

    @PostMapping
    public ResponseEntity<OrderDto> placeOrder(@Valid @RequestBody PlaceOrderRequest req) {
        return ResponseEntity.status(HttpStatus.CREATED).body(orderService.placeOrderFromCart(req));
    }

    @PostMapping("/buy-now")
    public ResponseEntity<OrderDto> buyNow(@Valid @RequestBody BuyNowRequest req) {
        return ResponseEntity.status(HttpStatus.CREATED).body(orderService.buyNow(req));
    }

    @PostMapping("/{id}/cancel")
    public OrderDto cancel(@PathVariable Long id) {
        return orderService.cancelMyOrder(id);
    }
}
