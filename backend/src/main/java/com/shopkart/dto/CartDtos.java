package com.shopkart.dto;

import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotNull;
import java.math.BigDecimal;
import java.util.List;

public final class CartDtos {

    private CartDtos() {}

    public record AddCartItemRequest(
            @NotNull(message = "Product ID is required")
            Long productId,

            @Min(value = 1, message = "Quantity must be at least 1")
            @Max(value = 10, message = "Maximum 10 units per product")
            int quantity
    ) {}

    public record UpdateCartItemRequest(
            @Min(value = 1, message = "Quantity must be at least 1")
            @Max(value = 10, message = "Maximum 10 units per product")
            int quantity
    ) {}

    public record CartItemDto(
            Long id,
            Long productId,
            String title,
            String brand,
            String thumbnailUrl,
            BigDecimal price,
            BigDecimal mrp,
            int discountPercent,
            int stock,
            int quantity,
            BigDecimal lineTotal,
            BigDecimal lineMrp,
            boolean assured,
            String seller
    ) {}

    public record CartResponse(
            List<CartItemDto> items,
            int totalItems,
            BigDecimal mrpTotal,
            BigDecimal discountTotal,
            BigDecimal subtotal,
            BigDecimal deliveryCharge,
            BigDecimal totalAmount,
            BigDecimal totalSavings
    ) {}
}
