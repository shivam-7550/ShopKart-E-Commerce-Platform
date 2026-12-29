package com.shopkart.service;

import com.shopkart.dto.ProductDtos.ProductSummaryDto;
import com.shopkart.entity.Product;
import com.shopkart.entity.User;
import com.shopkart.entity.WishlistItem;
import com.shopkart.exception.ResourceNotFoundException;
import com.shopkart.repository.ProductRepository;
import com.shopkart.repository.WishlistItemRepository;
import com.shopkart.security.CurrentUser;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Map;

@Service
public class WishlistService {

    private final WishlistItemRepository wishlistRepository;
    private final ProductRepository productRepository;
    private final ProductService productService;
    private final CurrentUser currentUser;

    public WishlistService(
            WishlistItemRepository wishlistRepository,
            ProductRepository productRepository,
            ProductService productService,
            CurrentUser currentUser
    ) {
        this.wishlistRepository = wishlistRepository;
        this.productRepository = productRepository;
        this.productService = productService;
        this.currentUser = currentUser;
    }

    public List<ProductSummaryDto> getWishlist() {
        User user = currentUser.get();
        return wishlistRepository.findByUserIdOrderByAddedAtDesc(user.getId())
                .stream()
                .map(w -> productService.toSummary(w.getProduct()))
                .toList();
    }

    public List<Long> getWishlistProductIds() {
        User user = currentUser.get();
        return wishlistRepository.findByUserIdOrderByAddedAtDesc(user.getId())
                .stream()
                .map(w -> w.getProduct().getId())
                .toList();
    }

    @Transactional
    public Map<String, Object> toggle(Long productId) {
        User user = currentUser.get();
        Product product = productRepository.findById(productId)
                .filter(Product::isActive)
                .orElseThrow(() -> new ResourceNotFoundException("Product not found."));

        var existing = wishlistRepository.findByUserIdAndProductId(user.getId(), productId);
        boolean added;
        if (existing.isPresent()) {
            wishlistRepository.delete(existing.get());
            added = false;
        } else {
            wishlistRepository.save(new WishlistItem(user, product));
            added = true;
        }
        return Map.of("productId", productId, "wishlisted", added);
    }

    @Transactional
    public void remove(Long productId) {
        User user = currentUser.get();
        wishlistRepository.deleteByUserIdAndProductId(user.getId(), productId);
    }
}
