package com.shopkart.service;

import com.shopkart.dto.ProductDtos.*;
import com.shopkart.entity.Category;
import com.shopkart.entity.Product;
import com.shopkart.exception.BadRequestException;
import com.shopkart.exception.ResourceNotFoundException;
import com.shopkart.repository.CategoryRepository;
import com.shopkart.repository.ProductRepository;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.data.jpa.domain.JpaSort;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.util.ArrayList;
import java.util.LinkedHashMap;
import java.util.List;

@Service
public class ProductService {

    private final ProductRepository productRepository;
    private final CategoryRepository categoryRepository;

    public ProductService(ProductRepository productRepository, CategoryRepository categoryRepository) {
        this.productRepository = productRepository;
        this.categoryRepository = categoryRepository;
    }

    public List<CategoryDto> getAllCategories() {
        return categoryRepository.findAllByOrderByDisplayOrderAscNameAsc()
                .stream()
                .map(c -> new CategoryDto(c.getId(), c.getName(), c.getSlug(), c.getImageUrl(), c.getDisplayOrder()))
                .toList();
    }

    public PageResponse<ProductSummaryDto> searchProducts(
            String categorySlug,
            String query,
            String brand,
            BigDecimal minPrice,
            BigDecimal maxPrice,
            Double minRating,
            Integer minDiscount,
            boolean inStockOnly,
            boolean assuredOnly,
            boolean dealOnly,
            boolean featuredOnly,
            String sortBy,
            int page,
            int size
    ) {
        int safePage = Math.max(0, page);
        int safeSize = Math.min(Math.max(1, size), 48);
        Sort sort = switch (sortBy == null ? "relevance" : sortBy) {
            case "price_asc" -> Sort.by(Sort.Direction.ASC, "price");
            case "price_desc" -> Sort.by(Sort.Direction.DESC, "price");
            case "rating" -> Sort.by(Sort.Direction.DESC, "rating").and(Sort.by(Sort.Direction.DESC, "reviewCount"));
            case "discount_desc" -> JpaSort.unsafe(Sort.Direction.DESC, "(p.mrp - p.price) / NULLIF(p.mrp, 0)");
            case "newest" -> Sort.by(Sort.Direction.DESC, "createdAt");
            default -> Sort.by(Sort.Direction.DESC, "featured").and(Sort.by(Sort.Direction.DESC, "rating"));
        };

        Pageable pageable = PageRequest.of(safePage, safeSize, sort);
        String cleanCat = normalize(categorySlug);
        String cleanQuery = normalize(query);
        String cleanBrand = normalize(brand);

        Page<Product> result = productRepository.searchProducts(
                cleanCat, cleanQuery, cleanBrand, minPrice, maxPrice, minRating,
                minDiscount, inStockOnly, assuredOnly, dealOnly, featuredOnly, pageable
        );

        return new PageResponse<>(
                result.getContent().stream().map(this::toSummary).toList(),
                result.getNumber(),
                result.getSize(),
                result.getTotalElements(),
                result.getTotalPages(),
                result.isLast()
        );
    }

    public List<ProductSummaryDto> getRecommendations(List<String> categorySlugs, List<Long> excludeIds) {
        List<String> cleanCats = categorySlugs == null ? List.of() : categorySlugs.stream()
                .map(this::normalize)
                .filter(java.util.Objects::nonNull)
                .toList();
        if (cleanCats.isEmpty()) {
            return getFeatured();
        }
        List<Long> safeExclude = (excludeIds == null || excludeIds.isEmpty()) ? List.of(-1L) : excludeIds;
        List<Product> recs = productRepository.findRecommendedByCategories(cleanCats, safeExclude, PageRequest.of(0, 8));
        if (recs.isEmpty()) {
            return getFeatured();
        }
        return recs.stream().map(this::toSummary).toList();
    }

    public List<String> getBrands(String categorySlug) {
        return productRepository.findDistinctBrands(normalize(categorySlug));
    }

    public List<ProductSummaryDto> getDealsOfTheDay() {
        return productRepository.findTop12ByActiveTrueAndDealOfTheDayTrueOrderByIdAsc()
                .stream().map(this::toSummary).toList();
    }

    public List<ProductSummaryDto> getFeatured() {
        return productRepository.findTop12ByActiveTrueAndFeaturedTrueOrderByRatingDesc()
                .stream().map(this::toSummary).toList();
    }

    public ProductDetailDto getProductById(Long id) {
        Product p = productRepository.findById(id)
                .filter(Product::isActive)
                .orElseThrow(() -> new ResourceNotFoundException("Product not found."));
        return toDetail(p);
    }

    public List<ProductSummaryDto> getRelatedProducts(Long id) {
        Product p = productRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Product not found."));
        return productRepository.findTop8ByActiveTrueAndCategorySlugAndIdNotOrderByRatingDesc(
                p.getCategory().getSlug(), p.getId()
        ).stream().map(this::toSummary).toList();
    }

    public List<ProductDetailDto> adminGetAllProducts() {
        return productRepository.findAll(Sort.by(Sort.Direction.DESC, "id"))
                .stream().map(this::toDetail).toList();
    }

    @Transactional
    public ProductDetailDto createProduct(AdminProductRequest req) {
        if (req.mrp().compareTo(req.price()) < 0) {
            throw new BadRequestException("MRP cannot be less than selling price.");
        }
        Category category = categoryRepository.findById(req.categoryId())
                .orElseThrow(() -> new ResourceNotFoundException("Category not found."));

        Product p = new Product();
        applyRequest(p, req, category);
        p.setActive(true);
        return toDetail(productRepository.save(p));
    }

    @Transactional
    public ProductDetailDto updateProduct(Long id, AdminProductRequest req) {
        if (req.mrp().compareTo(req.price()) < 0) {
            throw new BadRequestException("MRP cannot be less than selling price.");
        }
        Product p = productRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Product not found."));
        Category category = categoryRepository.findById(req.categoryId())
                .orElseThrow(() -> new ResourceNotFoundException("Category not found."));

        applyRequest(p, req, category);
        return toDetail(productRepository.save(p));
    }

    @Transactional
    public void deleteProduct(Long id) {
        Product p = productRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Product not found."));
        p.setActive(false);
        productRepository.save(p);
    }

    private void applyRequest(Product p, AdminProductRequest req, Category category) {
        p.setTitle(req.title().trim());
        p.setBrand(req.brand().trim());
        p.setDescription(req.description().trim());
        p.setPrice(req.price());
        p.setMrp(req.mrp());
        p.setStock(req.stock());
        p.setThumbnailUrl(req.thumbnailUrl().trim());
        p.setImageUrls(req.imageUrls() != null && !req.imageUrls().isEmpty()
                ? new ArrayList<>(req.imageUrls())
                : new ArrayList<>(List.of(req.thumbnailUrl().trim())));
        p.setHighlights(req.highlights() != null ? new ArrayList<>(req.highlights()) : new ArrayList<>());
        p.setSpecifications(req.specifications() != null ? new LinkedHashMap<>(req.specifications()) : new LinkedHashMap<>());
        p.setCategory(category);
        p.setAssured(req.assured());
        p.setFeatured(req.featured());
        p.setDealOfTheDay(req.dealOfTheDay());
        if (req.seller() != null && !req.seller().isBlank()) p.setSeller(req.seller().trim());
        if (req.warranty() != null && !req.warranty().isBlank()) p.setWarranty(req.warranty().trim());
        if (req.returnPolicy() != null && !req.returnPolicy().isBlank()) p.setReturnPolicy(req.returnPolicy().trim());
    }

    public ProductSummaryDto toSummary(Product p) {
        return new ProductSummaryDto(
                p.getId(),
                p.getTitle(),
                p.getBrand(),
                p.getPrice(),
                p.getMrp(),
                p.getDiscountPercent(),
                p.getStock(),
                p.getThumbnailUrl(),
                p.getCategory().getName(),
                p.getCategory().getSlug(),
                p.getRating(),
                p.getReviewCount(),
                p.isAssured(),
                p.isFeatured(),
                p.isDealOfTheDay()
        );
    }

    public ProductDetailDto toDetail(Product p) {
        return new ProductDetailDto(
                p.getId(),
                p.getTitle(),
                p.getBrand(),
                p.getDescription(),
                p.getPrice(),
                p.getMrp(),
                p.getDiscountPercent(),
                p.getStock(),
                p.getThumbnailUrl(),
                p.getImageUrls(),
                p.getHighlights(),
                p.getSpecifications(),
                p.getCategory().getId(),
                p.getCategory().getName(),
                p.getCategory().getSlug(),
                p.getRating(),
                p.getReviewCount(),
                p.isAssured(),
                p.isFeatured(),
                p.isDealOfTheDay(),
                p.isActive(),
                p.getSeller(),
                p.getWarranty(),
                p.getReturnPolicy()
        );
    }

    private String normalize(String s) {
        return (s == null || s.trim().isEmpty()) ? null : s.trim();
    }
}
