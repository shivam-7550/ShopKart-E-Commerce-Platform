package com.shopkart.service;

import com.shopkart.dto.CartDtos.*;
import com.shopkart.entity.CartItem;
import com.shopkart.entity.Product;
import com.shopkart.entity.User;
import com.shopkart.exception.BadRequestException;
import com.shopkart.exception.ResourceNotFoundException;
import com.shopkart.repository.CartItemRepository;
import com.shopkart.repository.ProductRepository;
import com.shopkart.security.CurrentUser;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.util.List;

@Service
public class CartService {

    public static final BigDecimal FREE_DELIVERY_THRESHOLD = new BigDecimal("499");
    public static final BigDecimal DELIVERY_CHARGE = new BigDecimal("49");

    private final CartItemRepository cartItemRepository;
    private final ProductRepository productRepository;
    private final CurrentUser currentUser;

    public CartService(CartItemRepository cartItemRepository, ProductRepository productRepository, CurrentUser currentUser) {
        this.cartItemRepository = cartItemRepository;
        this.productRepository = productRepository;
        this.currentUser = currentUser;
    }

    public CartResponse getCart() {
        User user = currentUser.get();
        return buildResponse(cartItemRepository.findByUserIdOrderByAddedAtDesc(user.getId()));
    }

    @Transactional
    public CartResponse addItem(AddCartItemRequest req) {
        User user = currentUser.get();
        Product product = productRepository.findById(req.productId())
                .filter(Product::isActive)
                .orElseThrow(() -> new ResourceNotFoundException("Product not found."));

        if (product.getStock() <= 0) {
            throw new BadRequestException("This product is currently out of stock.");
        }

        CartItem item = cartItemRepository.findByUserIdAndProductId(user.getId(), product.getId())
                .orElse(null);

        if (item == null) {
            if (req.quantity() > product.getStock()) {
                throw new BadRequestException("Only " + product.getStock() + " units left in stock.");
            }
            item = new CartItem(user, product, req.quantity());
        } else {
            int newQty = Math.min(item.getQuantity() + req.quantity(), 10);
            if (newQty > product.getStock()) {
                throw new BadRequestException("Only " + product.getStock() + " units left in stock.");
            }
            item.setQuantity(newQty);
        }

        cartItemRepository.save(item);
        return buildResponse(cartItemRepository.findByUserIdOrderByAddedAtDesc(user.getId()));
    }

    @Transactional
    public CartResponse updateItem(Long cartItemId, UpdateCartItemRequest req) {
        User user = currentUser.get();
        // Ownership check prevents IDOR
        CartItem item = cartItemRepository.findByIdAndUserId(cartItemId, user.getId())
                .orElseThrow(() -> new ResourceNotFoundException("Cart item not found."));

        if (req.quantity() > item.getProduct().getStock()) {
            throw new BadRequestException("Only " + item.getProduct().getStock() + " units available.");
        }
        item.setQuantity(req.quantity());
        cartItemRepository.save(item);
        return buildResponse(cartItemRepository.findByUserIdOrderByAddedAtDesc(user.getId()));
    }

    @Transactional
    public CartResponse removeItem(Long cartItemId) {
        User user = currentUser.get();
        CartItem item = cartItemRepository.findByIdAndUserId(cartItemId, user.getId())
                .orElseThrow(() -> new ResourceNotFoundException("Cart item not found."));
        cartItemRepository.delete(item);
        return buildResponse(cartItemRepository.findByUserIdOrderByAddedAtDesc(user.getId()));
    }

    @Transactional
    public CartResponse clearCart() {
        User user = currentUser.get();
        cartItemRepository.deleteByUserId(user.getId());
        return buildResponse(List.of());
    }

    private CartResponse buildResponse(List<CartItem> items) {
        List<CartItemDto> dtos = items.stream().map(ci -> {
            Product p = ci.getProduct();
            BigDecimal lineTotal = p.getPrice().multiply(BigDecimal.valueOf(ci.getQuantity()));
            BigDecimal lineMrp = p.getMrp().multiply(BigDecimal.valueOf(ci.getQuantity()));
            return new CartItemDto(
                    ci.getId(),
                    p.getId(),
                    p.getTitle(),
                    p.getBrand(),
                    p.getThumbnailUrl(),
                    p.getPrice(),
                    p.getMrp(),
                    p.getDiscountPercent(),
                    p.getStock(),
                    ci.getQuantity(),
                    lineTotal,
                    lineMrp,
                    p.isAssured(),
                    p.getSeller()
            );
        }).toList();

        int totalItems = dtos.stream().mapToInt(CartItemDto::quantity).sum();
        BigDecimal mrpTotal = dtos.stream().map(CartItemDto::lineMrp).reduce(BigDecimal.ZERO, BigDecimal::add);
        BigDecimal subtotal = dtos.stream().map(CartItemDto::lineTotal).reduce(BigDecimal.ZERO, BigDecimal::add);
        BigDecimal discountTotal = mrpTotal.subtract(subtotal);
        BigDecimal delivery = subtotal.compareTo(BigDecimal.ZERO) == 0 || subtotal.compareTo(FREE_DELIVERY_THRESHOLD) >= 0
                ? BigDecimal.ZERO
                : DELIVERY_CHARGE;
        BigDecimal totalAmount = subtotal.add(delivery);

        return new CartResponse(dtos, totalItems, mrpTotal, discountTotal, subtotal, delivery, totalAmount, discountTotal);
    }
}
