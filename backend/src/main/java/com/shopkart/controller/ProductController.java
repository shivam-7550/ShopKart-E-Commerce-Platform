package com.shopkart.controller;

import com.shopkart.dto.ProductDtos.*;
import com.shopkart.service.ProductService;
import org.springframework.web.bind.annotation.*;

import java.math.BigDecimal;
import java.util.List;

@RestController
@RequestMapping("/api")
public class ProductController {

    private final ProductService productService;

    public ProductController(ProductService productService) {
        this.productService = productService;
    }

    @GetMapping("/categories")
    public List<CategoryDto> categories() {
        return productService.getAllCategories();
    }

    @GetMapping("/products")
    public PageResponse<ProductSummaryDto> list(
            @RequestParam(required = false) String category,
            @RequestParam(required = false) String q,
            @RequestParam(required = false) String brand,
            @RequestParam(required = false) BigDecimal minPrice,
            @RequestParam(required = false) BigDecimal maxPrice,
            @RequestParam(required = false) Double minRating,
            @RequestParam(required = false) Integer minDiscount,
            @RequestParam(defaultValue = "false") boolean inStock,
            @RequestParam(defaultValue = "false") boolean assured,
            @RequestParam(defaultValue = "false") boolean deals,
            @RequestParam(defaultValue = "false") boolean featured,
            @RequestParam(defaultValue = "relevance") String sort,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "12") int size
    ) {
        return productService.searchProducts(
                category, q, brand, minPrice, maxPrice, minRating,
                minDiscount, inStock, assured, deals, featured, sort, page, size
        );
    }

    @GetMapping("/products/recommendations")
    public List<ProductSummaryDto> recommendations(
            @RequestParam(required = false) List<String> categories,
            @RequestParam(required = false) List<Long> excludeIds
    ) {
        return productService.getRecommendations(categories, excludeIds);
    }

    @GetMapping("/products/deals")
    public List<ProductSummaryDto> deals() {
        return productService.getDealsOfTheDay();
    }

    @GetMapping("/products/featured")
    public List<ProductSummaryDto> featured() {
        return productService.getFeatured();
    }

    @GetMapping("/products/brands")
    public List<String> brands(@RequestParam(required = false) String category) {
        return productService.getBrands(category);
    }

    @GetMapping("/products/{id}")
    public ProductDetailDto detail(@PathVariable Long id) {
        return productService.getProductById(id);
    }

    @GetMapping("/products/{id}/related")
    public List<ProductSummaryDto> related(@PathVariable Long id) {
        return productService.getRelatedProducts(id);
    }
}
