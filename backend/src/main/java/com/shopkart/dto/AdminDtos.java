package com.shopkart.dto;

import com.shopkart.entity.Role;
import jakarta.validation.constraints.*;
import java.math.BigDecimal;
import java.time.Instant;
import java.util.Map;

public final class AdminDtos {

    private AdminDtos() {}

    public record DashboardStatsDto(
            long totalProducts,
            long activeProducts,
            long lowStockCount,
            long outOfStockCount,
            long totalOrders,
            long pendingOrders,
            long totalUsers,
            long activeUsers,
            long totalCategories,
            long totalReviews,
            long openInquiries,
            BigDecimal totalRevenue,
            Map<String, Long> orderStatusBreakdown
    ) {}

    public record AdminCategoryDto(
            Long id,
            String name,
            String slug,
            String imageUrl,
            int displayOrder,
            long productCount
    ) {}

    public record AdminCategoryRequest(
            @NotBlank(message = "Category name is required")
            @Size(max = 80)
            String name,

            @Size(max = 80)
            @Pattern(regexp = "^$|^[a-z0-9]+(?:-[a-z0-9]+)*$", message = "Slug must be lowercase letters, numbers, and hyphens")
            String slug,

            @Size(max = 500)
            String imageUrl,

            @Min(0)
            int displayOrder
    ) {}

    public record UpdateStockRequest(
            @Min(value = 0, message = "Stock cannot be negative")
            @Max(value = 100000, message = "Stock value is too large")
            int stock
    ) {}

    public record AdminUserDto(
            Long id,
            String fullName,
            String email,
            String phone,
            Role role,
            boolean enabled,
            long orderCount,
            BigDecimal totalSpent,
            Instant createdAt
    ) {}

    public record UpdateUserRoleRequest(
            @NotNull(message = "Role is required")
            Role role
    ) {}

    public record AdminReviewDto(
            Long id,
            Long productId,
            String productTitle,
            String productThumbnail,
            Long userId,
            String userName,
            String userEmail,
            int rating,
            String title,
            String comment,
            boolean verifiedPurchase,
            Instant createdAt
    ) {}

    public record ContactRequest(
            @NotBlank(message = "Name is required")
            @Size(max = 100)
            String name,

            @NotBlank(message = "Email is required")
            @Email(message = "Enter a valid email")
            @Size(max = 150)
            String email,

            @Pattern(regexp = "^$|^[6-9][0-9]{9}$", message = "Enter a valid 10-digit Indian mobile number")
            String phone,

            @NotBlank(message = "Subject is required")
            @Size(max = 120)
            String subject,

            @NotBlank(message = "Message is required")
            @Size(max = 2000)
            String message
    ) {}

    public record ContactMessageDto(
            Long id,
            String name,
            String email,
            String phone,
            String subject,
            String message,
            boolean resolved,
            String adminNote,
            Instant createdAt
    ) {}

    public record UpdateInquiryRequest(
            boolean resolved,
            @Size(max = 500)
            String adminNote
    ) {}
}
