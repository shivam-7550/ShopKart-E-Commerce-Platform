package com.shopkart.controller;

import com.shopkart.dto.ProductDtos.ProductSummaryDto;
import com.shopkart.service.WishlistService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/wishlist")
public class WishlistController {

    private final WishlistService wishlistService;

    public WishlistController(WishlistService wishlistService) {
        this.wishlistService = wishlistService;
    }

    @GetMapping
    public List<ProductSummaryDto> getWishlist() {
        return wishlistService.getWishlist();
    }

    @GetMapping("/ids")
    public List<Long> getWishlistIds() {
        return wishlistService.getWishlistProductIds();
    }

    @PostMapping("/{productId}/toggle")
    public Map<String, Object> toggle(@PathVariable Long productId) {
        return wishlistService.toggle(productId);
    }

    @DeleteMapping("/{productId}")
    public ResponseEntity<Void> remove(@PathVariable Long productId) {
        wishlistService.remove(productId);
        return ResponseEntity.noContent().build();
    }
}
