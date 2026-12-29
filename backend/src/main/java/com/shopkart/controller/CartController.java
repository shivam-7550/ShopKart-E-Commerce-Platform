package com.shopkart.controller;

import com.shopkart.dto.CartDtos.*;
import com.shopkart.service.CartService;
import jakarta.validation.Valid;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/cart")
public class CartController {

    private final CartService cartService;

    public CartController(CartService cartService) {
        this.cartService = cartService;
    }

    @GetMapping
    public CartResponse getCart() {
        return cartService.getCart();
    }

    @PostMapping("/items")
    public CartResponse addItem(@Valid @RequestBody AddCartItemRequest req) {
        return cartService.addItem(req);
    }

    @PutMapping("/items/{id}")
    public CartResponse updateItem(@PathVariable Long id, @Valid @RequestBody UpdateCartItemRequest req) {
        return cartService.updateItem(id, req);
    }

    @DeleteMapping("/items/{id}")
    public CartResponse removeItem(@PathVariable Long id) {
        return cartService.removeItem(id);
    }

    @DeleteMapping
    public CartResponse clearCart() {
        return cartService.clearCart();
    }
}
