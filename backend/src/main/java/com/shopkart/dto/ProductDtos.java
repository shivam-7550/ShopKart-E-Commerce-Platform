package com.shopkart.dto;

import jakarta.validation.constraints.*;
import java.math.BigDecimal;
import java.util.List;
import java.util.Map;

public final class ProductDtos {

    private ProductDtos() {}

    public record CategoryDto(
            Long id,
            String name,
            String slug,
            String imageUrl,
            int displayOrder
    ) {}

    public record ProductSummaryDto(
            Long id,
            String title,
            String brand,
            BigDecimal price,
            BigDecimal mrp,
            int discountPercent,
            int stock,
            String thumbnailUrl,
            String categoryName,
            String categorySlug,
            double rating,
            int reviewCount,
            boolean assured,
            boolean featured,
            boolean dealOfTheDay
    ) {}

    public record ProductDetailDto(
            Long id,
            String title,
            String brand,
            String description,
            BigDecimal price,
            BigDecimal mrp,
            int discountPercent,
            int stock,
            String thumbnailUrl,
            List<String> imageUrls,
            List<String> highlights,
            Map<String, String> specifications,
            Long categoryId,
            String categoryName,
            String categorySlug,
            double rating,
            int reviewCount,
            boolean assured,
            boolean featured,
            boolean dealOfTheDay,
            boolean active,
            String seller,
            String warranty,
            String returnPolicy
    ) {}

    public record PageResponse<T>(
            List<T> content,
            int page,
            int size,
            long totalElements,
            int totalPages,
            boolean last
    ) {}

    public record AdminProductRequest(
            @NotBlank(message = "Title is required")
            @Size(max = 220)
            String title,

            @NotBlank(message = "Brand is required")
            @Size(max = 100)
            String brand,

            @NotBlank(message = "Description is required")
            @Size(max = 2000)
            String description,

            @NotNull(message = "Price is required")
            @DecimalMin(value = "1.00", message = "Price must be at least 1")
            BigDecimal price,

            @NotNull(message = "MRP is required")
            @DecimalMin(value = "1.00", message = "MRP must be at least 1")
            BigDecimal mrp,

            @Min(value = 0, message = "Stock cannot be negative")
            int stock,

            @NotBlank(message = "Thumbnail URL is required")
            @Size(max = 600)
            String thumbnailUrl,

            List<String> imageUrls,
            List<String> highlights,
            Map<String, String> specifications,

            @NotNull(message = "Category ID is required")
            Long categoryId,

            boolean assured,
            boolean featured,
            boolean dealOfTheDay,
            String seller,
            String warranty,
            String returnPolicy
    ) {}
}
