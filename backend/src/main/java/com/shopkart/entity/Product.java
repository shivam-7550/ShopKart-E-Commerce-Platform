package com.shopkart.entity;

import jakarta.persistence.*;
import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.Instant;
import java.util.ArrayList;
import java.util.List;

@Entity
@Table(name = "products", indexes = {
        @Index(name = "idx_products_category", columnList = "category_id"),
        @Index(name = "idx_products_price", columnList = "price"),
        @Index(name = "idx_products_brand", columnList = "brand")
})
public class Product {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, length = 220)
    private String title;

    @Column(nullable = false, length = 100)
    private String brand;

    @Column(nullable = false, length = 2000)
    private String description;

    @Column(nullable = false, precision = 12, scale = 2)
    private BigDecimal price;

    @Column(nullable = false, precision = 12, scale = 2)
    private BigDecimal mrp;

    @Column(nullable = false)
    private int stock;

    @Column(nullable = false, length = 600)
    private String thumbnailUrl;

    @ElementCollection(fetch = FetchType.EAGER)
    @CollectionTable(name = "product_images", joinColumns = @JoinColumn(name = "product_id"))
    @Column(name = "image_url", length = 600, nullable = false)
    private List<String> imageUrls = new ArrayList<>();

    @ElementCollection(fetch = FetchType.EAGER)
    @CollectionTable(name = "product_highlights", joinColumns = @JoinColumn(name = "product_id"))
    @Column(name = "highlight", length = 300, nullable = false)
    private List<String> highlights = new ArrayList<>();

    @ElementCollection(fetch = FetchType.EAGER)
    @CollectionTable(name = "product_specifications", joinColumns = @JoinColumn(name = "product_id"))
    @MapKeyColumn(name = "spec_key", length = 100)
    @Column(name = "spec_value", length = 300)
    private java.util.Map<String, String> specifications = new java.util.LinkedHashMap<>();

    @ManyToOne(fetch = FetchType.EAGER, optional = false)
    @JoinColumn(name = "category_id", nullable = false)
    private Category category;

    @Column(nullable = false)
    private double rating = 4.2;

    @Column(nullable = false)
    private int reviewCount = 0;

    @Column(nullable = false)
    private boolean assured = true;

    @Column(nullable = false)
    private boolean featured = false;

    @Column(nullable = false)
    private boolean dealOfTheDay = false;

    @Column(nullable = false)
    private boolean active = true;

    @Column(nullable = false, length = 120)
    private String seller = "ShopKart Retail Pvt. Ltd.";

    @Column(nullable = false, length = 160)
    private String warranty = "1 Year Manufacturer Warranty";

    @Column(nullable = false, length = 120)
    private String returnPolicy = "7 Days Replacement Policy";

    @Column(nullable = false, updatable = false)
    private Instant createdAt = Instant.now();

    public Product() {}

    public int getDiscountPercent() {
        if (mrp == null || price == null || mrp.compareTo(BigDecimal.ZERO) <= 0 || mrp.compareTo(price) <= 0) {
            return 0;
        }
        return mrp.subtract(price)
                .multiply(BigDecimal.valueOf(100))
                .divide(mrp, 0, RoundingMode.HALF_UP)
                .intValue();
    }

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public String getTitle() { return title; }
    public void setTitle(String title) { this.title = title; }

    public String getBrand() { return brand; }
    public void setBrand(String brand) { this.brand = brand; }

    public String getDescription() { return description; }
    public void setDescription(String description) { this.description = description; }

    public BigDecimal getPrice() { return price; }
    public void setPrice(BigDecimal price) { this.price = price; }

    public BigDecimal getMrp() { return mrp; }
    public void setMrp(BigDecimal mrp) { this.mrp = mrp; }

    public int getStock() { return stock; }
    public void setStock(int stock) { this.stock = stock; }

    public String getThumbnailUrl() { return thumbnailUrl; }
    public void setThumbnailUrl(String thumbnailUrl) { this.thumbnailUrl = thumbnailUrl; }

    public List<String> getImageUrls() { return imageUrls; }
    public void setImageUrls(List<String> imageUrls) { this.imageUrls = imageUrls; }

    public List<String> getHighlights() { return highlights; }
    public void setHighlights(List<String> highlights) { this.highlights = highlights; }

    public java.util.Map<String, String> getSpecifications() { return specifications; }
    public void setSpecifications(java.util.Map<String, String> specifications) { this.specifications = specifications; }

    public Category getCategory() { return category; }
    public void setCategory(Category category) { this.category = category; }

    public double getRating() { return rating; }
    public void setRating(double rating) { this.rating = rating; }

    public int getReviewCount() { return reviewCount; }
    public void setReviewCount(int reviewCount) { this.reviewCount = reviewCount; }

    public boolean isAssured() { return assured; }
    public void setAssured(boolean assured) { this.assured = assured; }

    public boolean isFeatured() { return featured; }
    public void setFeatured(boolean featured) { this.featured = featured; }

    public boolean isDealOfTheDay() { return dealOfTheDay; }
    public void setDealOfTheDay(boolean dealOfTheDay) { this.dealOfTheDay = dealOfTheDay; }

    public boolean isActive() { return active; }
    public void setActive(boolean active) { this.active = active; }

    public String getSeller() { return seller; }
    public void setSeller(String seller) { this.seller = seller; }

    public String getWarranty() { return warranty; }
    public void setWarranty(String warranty) { this.warranty = warranty; }

    public String getReturnPolicy() { return returnPolicy; }
    public void setReturnPolicy(String returnPolicy) { this.returnPolicy = returnPolicy; }

    public Instant getCreatedAt() { return createdAt; }
    public void setCreatedAt(Instant createdAt) { this.createdAt = createdAt; }
}
