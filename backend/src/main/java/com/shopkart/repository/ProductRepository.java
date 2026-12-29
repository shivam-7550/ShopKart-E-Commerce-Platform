package com.shopkart.repository;

import com.shopkart.entity.Product;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import java.math.BigDecimal;
import java.util.List;

public interface ProductRepository extends JpaRepository<Product, Long> {

    @Query("""
        SELECT p FROM Product p
        WHERE p.active = true
          AND (:categorySlug IS NULL OR p.category.slug = :categorySlug)
          AND (:query IS NULL OR LOWER(p.title) LIKE LOWER(CONCAT('%', :query, '%'))
               OR LOWER(p.brand) LIKE LOWER(CONCAT('%', :query, '%'))
               OR LOWER(p.category.name) LIKE LOWER(CONCAT('%', :query, '%'))
               OR LOWER(p.description) LIKE LOWER(CONCAT('%', :query, '%')))
          AND (:brand IS NULL OR LOWER(p.brand) = LOWER(:brand))
          AND (:minPrice IS NULL OR p.price >= :minPrice)
          AND (:maxPrice IS NULL OR p.price <= :maxPrice)
          AND (:minRating IS NULL OR p.rating >= :minRating)
          AND (:minDiscount IS NULL OR (p.mrp > p.price AND ((p.mrp - p.price) * 100.0 / p.mrp) >= :minDiscount))
          AND (:inStockOnly = false OR p.stock > 0)
          AND (:assuredOnly = false OR p.assured = true)
          AND (:dealOnly = false OR p.dealOfTheDay = true)
          AND (:featuredOnly = false OR p.featured = true)
        """)
    Page<Product> searchProducts(
            @Param("categorySlug") String categorySlug,
            @Param("query") String query,
            @Param("brand") String brand,
            @Param("minPrice") BigDecimal minPrice,
            @Param("maxPrice") BigDecimal maxPrice,
            @Param("minRating") Double minRating,
            @Param("minDiscount") Integer minDiscount,
            @Param("inStockOnly") boolean inStockOnly,
            @Param("assuredOnly") boolean assuredOnly,
            @Param("dealOnly") boolean dealOnly,
            @Param("featuredOnly") boolean featuredOnly,
            Pageable pageable
    );

    @Query("""
        SELECT p FROM Product p
        WHERE p.active = true
          AND p.stock > 0
          AND p.category.slug IN :categorySlugs
          AND p.id NOT IN :excludeIds
        ORDER BY p.featured DESC, p.rating DESC, p.reviewCount DESC
        """)
    List<Product> findRecommendedByCategories(
            @Param("categorySlugs") List<String> categorySlugs,
            @Param("excludeIds") List<Long> excludeIds,
            Pageable pageable
    );

    @Query("SELECT DISTINCT p.brand FROM Product p WHERE p.active = true AND (:categorySlug IS NULL OR p.category.slug = :categorySlug) ORDER BY p.brand")
    List<String> findDistinctBrands(@Param("categorySlug") String categorySlug);

    List<Product> findTop12ByActiveTrueAndDealOfTheDayTrueOrderByIdAsc();
    List<Product> findTop12ByActiveTrueAndFeaturedTrueOrderByRatingDesc();
    List<Product> findTop8ByActiveTrueAndCategorySlugAndIdNotOrderByRatingDesc(String slug, Long excludeId);
    long countByActiveTrue();
    long countByCategoryId(Long categoryId);
    long countByActiveTrueAndStock(int stock);
    long countByActiveTrueAndStockGreaterThanAndStockLessThanEqual(int minExclusive, int maxInclusive);
}
