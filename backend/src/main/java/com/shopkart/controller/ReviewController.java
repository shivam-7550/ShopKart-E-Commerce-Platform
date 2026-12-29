package com.shopkart.controller;

import com.shopkart.dto.ReviewDtos.*;
import com.shopkart.service.ReviewService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api")
public class ReviewController {

    private final ReviewService reviewService;

    public ReviewController(ReviewService reviewService) {
        this.reviewService = reviewService;
    }

    @GetMapping("/products/{productId}/reviews")
    public List<ReviewDto> list(@PathVariable Long productId) {
        return reviewService.getProductReviews(productId);
    }

    @PostMapping("/products/{productId}/reviews")
    public ResponseEntity<ReviewDto> create(@PathVariable Long productId, @Valid @RequestBody CreateReviewRequest req) {
        return ResponseEntity.status(HttpStatus.CREATED).body(reviewService.addOrUpdateReview(productId, req));
    }

    @DeleteMapping("/reviews/{reviewId}")
    public ResponseEntity<Void> delete(@PathVariable Long reviewId) {
        reviewService.deleteMyReview(reviewId);
        return ResponseEntity.noContent().build();
    }
}
