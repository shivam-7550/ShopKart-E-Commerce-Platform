package com.shopkart.dto;

import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import java.time.Instant;

public final class ReviewDtos {

    private ReviewDtos() {}

    public record CreateReviewRequest(
            @Min(value = 1, message = "Rating must be between 1 and 5")
            @Max(value = 5, message = "Rating must be between 1 and 5")
            int rating,

            @NotBlank(message = "Review title is required")
            @Size(max = 120)
            String title,

            @NotBlank(message = "Review comment is required")
            @Size(max = 1000)
            String comment
    ) {}

    public record ReviewDto(
            Long id,
            Long userId,
            String userName,
            int rating,
            String title,
            String comment,
            boolean verifiedPurchase,
            Instant createdAt
    ) {}
}
