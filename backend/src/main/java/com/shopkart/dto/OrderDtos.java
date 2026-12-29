package com.shopkart.dto;

import com.shopkart.entity.OrderStatus;
import com.shopkart.entity.PaymentMethod;
import com.shopkart.entity.PaymentStatus;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import java.math.BigDecimal;
import java.time.Instant;
import java.util.List;

public final class OrderDtos {

    private OrderDtos() {}

    public record PlaceOrderRequest(
            @NotNull(message = "Delivery address is required")
            Long addressId,

            @NotNull(message = "Payment method is required")
            PaymentMethod paymentMethod,

            @Size(max = 40)
            String couponCode
    ) {}

    public record BuyNowRequest(
            @NotNull(message = "Product ID is required")
            Long productId,

            @Min(value = 1, message = "Quantity must be at least 1")
            @Max(value = 10, message = "Maximum 10 units per order")
            int quantity,

            @NotNull(message = "Delivery address is required")
            Long addressId,

            @NotNull(message = "Payment method is required")
            PaymentMethod paymentMethod,

            @Size(max = 40)
            String couponCode
    ) {}

    public record UpdateOrderStatusRequest(
            @NotNull(message = "Status is required")
            OrderStatus status
    ) {}

    public record OrderItemDto(
            Long id,
            Long productId,
            String productTitle,
            String productBrand,
            String productThumbnail,
            int quantity,
            BigDecimal unitPrice,
            BigDecimal unitMrp,
            BigDecimal lineTotal
    ) {}

    public record OrderDto(
            Long id,
            String orderNumber,
            String customerName,
            String customerEmail,
            OrderStatus status,
            PaymentMethod paymentMethod,
            PaymentStatus paymentStatus,
            BigDecimal mrpTotal,
            BigDecimal discountTotal,
            BigDecimal couponDiscount,
            String couponCode,
            BigDecimal deliveryCharge,
            BigDecimal totalAmount,
            String shippingName,
            String shippingPhone,
            String shippingAddressLine,
            String shippingCity,
            String shippingState,
            String shippingPincode,
            String paymentReference,
            List<OrderItemDto> items,
            Instant createdAt,
            Instant updatedAt
    ) {}

    public record AdminStatsDto(
            long totalProducts,
            long totalOrders,
            long totalUsers,
            BigDecimal totalRevenue,
            long pendingOrders
    ) {}
}
