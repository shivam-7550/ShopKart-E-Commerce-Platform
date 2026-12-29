package com.shopkart.repository;

import com.shopkart.entity.Order;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import java.math.BigDecimal;
import java.util.List;
import java.util.Optional;

public interface OrderRepository extends JpaRepository<Order, Long> {
    List<Order> findByUserIdOrderByCreatedAtDesc(Long userId);
    Optional<Order> findByIdAndUserId(Long id, Long userId);
    List<Order> findAllByOrderByCreatedAtDesc();

    @Query("""
        SELECT COUNT(o) > 0 FROM Order o JOIN o.items i
        WHERE o.user.id = :userId AND i.productId = :productId AND o.status <> com.shopkart.entity.OrderStatus.CANCELLED
        """)
    boolean hasUserPurchasedProduct(@Param("userId") Long userId, @Param("productId") Long productId);

    @Query("SELECT COALESCE(SUM(o.totalAmount), 0) FROM Order o WHERE o.status <> com.shopkart.entity.OrderStatus.CANCELLED")
    BigDecimal calculateTotalRevenue();
}
