package com.shopkart.service;

import com.shopkart.dto.ReviewDtos.*;
import com.shopkart.entity.Product;
import com.shopkart.entity.Review;
import com.shopkart.entity.User;
import com.shopkart.exception.ResourceNotFoundException;
import com.shopkart.repository.OrderRepository;
import com.shopkart.repository.ProductRepository;
import com.shopkart.repository.ReviewRepository;
import com.shopkart.security.CurrentUser;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
public class ReviewService {

    private final ReviewRepository reviewRepository;
    private final ProductRepository productRepository;
    private final OrderRepository orderRepository;
    private final CurrentUser currentUser;

    public ReviewService(
            ReviewRepository reviewRepository,
            ProductRepository productRepository,
            OrderRepository orderRepository,
            CurrentUser currentUser
    ) {
        this.reviewRepository = reviewRepository;
        this.productRepository = productRepository;
        this.orderRepository = orderRepository;
        this.currentUser = currentUser;
    }

    public List<ReviewDto> getProductReviews(Long productId) {
        return reviewRepository.findByProductIdOrderByCreatedAtDesc(productId)
                .stream().map(this::toDto).toList();
    }

    @Transactional
    public ReviewDto addOrUpdateReview(Long productId, CreateReviewRequest req) {
        User user = currentUser.get();
        Product product = productRepository.findById(productId)
                .filter(Product::isActive)
                .orElseThrow(() -> new ResourceNotFoundException("Product not found."));

        Review review = reviewRepository.findByUserIdAndProductId(user.getId(), productId)
                .orElseGet(Review::new);
        review.setUser(user);
        review.setProduct(product);
        review.setRating(req.rating());
        review.setTitle(req.title().trim());
        review.setComment(req.comment().trim());
        review.setVerifiedPurchase(orderRepository.hasUserPurchasedProduct(user.getId(), productId));
        review = reviewRepository.save(review);

        recalculateRating(product);
        return toDto(review);
    }

    @Transactional
    public void deleteMyReview(Long reviewId) {
        User user = currentUser.get();
        Review review = reviewRepository.findByIdAndUserId(reviewId, user.getId())
                .orElseThrow(() -> new ResourceNotFoundException("Review not found."));
        Product product = review.getProduct();
        reviewRepository.delete(review);
        recalculateRating(product);
    }

    private void recalculateRating(Product product) {
        List<Review> all = reviewRepository.findByProductIdOrderByCreatedAtDesc(product.getId());
        if (!all.isEmpty()) {
            double avg = all.stream().mapToInt(Review::getRating).average().orElse(4.2);
            product.setRating(Math.round(avg * 10.0) / 10.0);
            product.setReviewCount(all.size());
            productRepository.save(product);
        }
    }

    private ReviewDto toDto(Review r) {
        return new ReviewDto(
                r.getId(),
                r.getUser().getId(),
                r.getUser().getFullName(),
                r.getRating(),
                r.getTitle(),
                r.getComment(),
                r.isVerifiedPurchase(),
                r.getCreatedAt()
        );
    }
}
