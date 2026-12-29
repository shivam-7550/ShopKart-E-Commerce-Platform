package com.shopkart.service;

import com.shopkart.dto.AdminDtos.*;
import com.shopkart.dto.ProductDtos.ProductDetailDto;
import com.shopkart.entity.*;
import com.shopkart.exception.BadRequestException;
import com.shopkart.exception.ConflictException;
import com.shopkart.exception.ResourceNotFoundException;
import com.shopkart.repository.*;
import com.shopkart.security.CurrentUser;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.util.*;

@Service
public class AdminService {

    private final ProductRepository productRepository;
    private final CategoryRepository categoryRepository;
    private final OrderRepository orderRepository;
    private final UserRepository userRepository;
    private final ReviewRepository reviewRepository;
    private final ContactMessageRepository contactRepository;
    private final ProductService productService;
    private final CurrentUser currentUser;

    public AdminService(
            ProductRepository productRepository,
            CategoryRepository categoryRepository,
            OrderRepository orderRepository,
            UserRepository userRepository,
            ReviewRepository reviewRepository,
            ContactMessageRepository contactRepository,
            ProductService productService,
            CurrentUser currentUser
    ) {
        this.productRepository = productRepository;
        this.categoryRepository = categoryRepository;
        this.orderRepository = orderRepository;
        this.userRepository = userRepository;
        this.reviewRepository = reviewRepository;
        this.contactRepository = contactRepository;
        this.productService = productService;
        this.currentUser = currentUser;
    }

    // ==================== DASHBOARD STATS ====================

    public DashboardStatsDto getDashboardStats() {
        long totalProducts = productRepository.count();
        long activeProducts = productRepository.countByActiveTrue();
        long outOfStock = productRepository.countByActiveTrueAndStock(0);
        long lowStock = productRepository.countByActiveTrueAndStockGreaterThanAndStockLessThanEqual(0, 10);

        List<Order> allOrders = orderRepository.findAll();
        Map<String, Long> breakdown = new LinkedHashMap<>();
        for (OrderStatus s : OrderStatus.values()) {
            breakdown.put(s.name(), 0L);
        }
        long pendingOrders = 0;
        for (Order o : allOrders) {
            breakdown.compute(o.getStatus().name(), (k, v) -> v == null ? 1L : v + 1L);
            if (o.getStatus() == OrderStatus.PLACED
                    || o.getStatus() == OrderStatus.CONFIRMED
                    || o.getStatus() == OrderStatus.PACKED) {
                pendingOrders++;
            }
        }

        List<User> users = userRepository.findAll();
        long activeUsers = users.stream().filter(User::isEnabled).count();
        BigDecimal revenue = orderRepository.calculateTotalRevenue();

        return new DashboardStatsDto(
                totalProducts,
                activeProducts,
                lowStock,
                outOfStock,
                allOrders.size(),
                pendingOrders,
                users.size(),
                activeUsers,
                categoryRepository.count(),
                reviewRepository.count(),
                contactRepository.countByResolvedFalse(),
                revenue != null ? revenue : BigDecimal.ZERO,
                breakdown
        );
    }

    // ==================== PRODUCTS QUICK ACTIONS ====================

    @Transactional
    public ProductDetailDto updateProductStock(Long productId, int stock) {
        Product p = productRepository.findById(productId)
                .orElseThrow(() -> new ResourceNotFoundException("Product not found."));
        p.setStock(stock);
        return productService.toDetail(productRepository.save(p));
    }

    @Transactional
    public ProductDetailDto toggleProductActive(Long productId) {
        Product p = productRepository.findById(productId)
                .orElseThrow(() -> new ResourceNotFoundException("Product not found."));
        p.setActive(!p.isActive());
        return productService.toDetail(productRepository.save(p));
    }

    // ==================== CATEGORIES ====================

    public List<AdminCategoryDto> getAllCategories() {
        return categoryRepository.findAllByOrderByDisplayOrderAscNameAsc()
                .stream()
                .map(this::toCategoryDto)
                .toList();
    }

    @Transactional
    public AdminCategoryDto createCategory(AdminCategoryRequest req) {
        String name = req.name().trim();
        String slug = buildSlug(name, req.slug());
        if (categoryRepository.findBySlug(slug).isPresent()) {
            throw new ConflictException("A category with slug \"" + slug + "\" already exists.");
        }
        Category cat = new Category(
                name,
                slug,
                req.imageUrl() == null ? "" : req.imageUrl().trim(),
                req.displayOrder()
        );
        return toCategoryDto(categoryRepository.save(cat));
    }

    @Transactional
    public AdminCategoryDto updateCategory(Long id, AdminCategoryRequest req) {
        Category cat = categoryRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Category not found."));
        String name = req.name().trim();
        String slug = buildSlug(name, req.slug());

        var existingSlug = categoryRepository.findBySlug(slug);
        if (existingSlug.isPresent() && !existingSlug.get().getId().equals(id)) {
            throw new ConflictException("Another category already uses slug \"" + slug + "\".");
        }

        cat.setName(name);
        cat.setSlug(slug);
        cat.setImageUrl(req.imageUrl() == null ? "" : req.imageUrl().trim());
        cat.setDisplayOrder(req.displayOrder());
        return toCategoryDto(categoryRepository.save(cat));
    }

    @Transactional
    public void deleteCategory(Long id) {
        Category cat = categoryRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Category not found."));
        long productCount = productRepository.countByCategoryId(id);
        if (productCount > 0) {
            throw new BadRequestException("Cannot delete \"" + cat.getName() + "\" because " + productCount + " product(s) belong to it. Reassign or remove them first.");
        }
        categoryRepository.delete(cat);
    }

    // ==================== USERS / CUSTOMERS ====================

    public List<AdminUserDto> getAllUsers() {
        List<User> users = userRepository.findAll(Sort.by(Sort.Direction.DESC, "createdAt"));
        List<Order> allOrders = orderRepository.findAll();

        Map<Long, Long> orderCountMap = new HashMap<>();
        Map<Long, BigDecimal> spendMap = new HashMap<>();
        for (Order o : allOrders) {
            Long uid = o.getUser().getId();
            orderCountMap.merge(uid, 1L, Long::sum);
            if (o.getStatus() != OrderStatus.CANCELLED) {
                spendMap.merge(uid, o.getTotalAmount(), BigDecimal::add);
            }
        }

        return users.stream()
                .map(u -> new AdminUserDto(
                        u.getId(),
                        u.getFullName(),
                        u.getEmail(),
                        u.getPhone(),
                        u.getRole(),
                        u.isEnabled(),
                        orderCountMap.getOrDefault(u.getId(), 0L),
                        spendMap.getOrDefault(u.getId(), BigDecimal.ZERO),
                        u.getCreatedAt()
                ))
                .toList();
    }

    @Transactional
    public AdminUserDto toggleUserEnabled(Long userId) {
        User admin = currentUser.get();
        if (admin.getId().equals(userId)) {
            throw new BadRequestException("You cannot disable your own admin account.");
        }
        User target = userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("User not found."));
        target.setEnabled(!target.isEnabled());
        target = userRepository.save(target);
        return toUserDto(target);
    }

    @Transactional
    public AdminUserDto updateUserRole(Long userId, Role role) {
        User admin = currentUser.get();
        if (admin.getId().equals(userId) && role != Role.ADMIN) {
            throw new BadRequestException("You cannot remove your own ADMIN role.");
        }
        User target = userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("User not found."));
        target.setRole(role);
        target = userRepository.save(target);
        return toUserDto(target);
    }

    // ==================== REVIEWS MODERATION ====================

    public List<AdminReviewDto> getAllReviews() {
        return reviewRepository.findAllByOrderByCreatedAtDesc()
                .stream()
                .map(r -> new AdminReviewDto(
                        r.getId(),
                        r.getProduct().getId(),
                        r.getProduct().getTitle(),
                        r.getProduct().getThumbnailUrl(),
                        r.getUser().getId(),
                        r.getUser().getFullName(),
                        r.getUser().getEmail(),
                        r.getRating(),
                        r.getTitle(),
                        r.getComment(),
                        r.isVerifiedPurchase(),
                        r.getCreatedAt()
                ))
                .toList();
    }

    @Transactional
    public void deleteReview(Long reviewId) {
        Review review = reviewRepository.findById(reviewId)
                .orElseThrow(() -> new ResourceNotFoundException("Review not found."));
        Product product = review.getProduct();
        reviewRepository.delete(review);
        reviewRepository.flush();

        List<Review> remaining = reviewRepository.findByProductIdOrderByCreatedAtDesc(product.getId());
        if (remaining.isEmpty()) {
            product.setRating(4.2);
            product.setReviewCount(0);
        } else {
            double avg = remaining.stream().mapToInt(Review::getRating).average().orElse(4.2);
            product.setRating(Math.round(avg * 10.0) / 10.0);
            product.setReviewCount(remaining.size());
        }
        productRepository.save(product);
    }

    // ==================== CONTACT INQUIRIES ====================

    @Transactional
    public ContactMessageDto submitContactInquiry(ContactRequest req) {
        ContactMessage m = new ContactMessage();
        m.setName(req.name().trim());
        m.setEmail(req.email().trim().toLowerCase());
        m.setPhone(req.phone() == null || req.phone().isBlank() ? null : req.phone().trim());
        m.setSubject(req.subject().trim());
        m.setMessage(req.message().trim());
        m.setResolved(false);
        return toMessageDto(contactRepository.save(m));
    }

    public List<ContactMessageDto> getAllInquiries() {
        return contactRepository.findAllByOrderByCreatedAtDesc()
                .stream()
                .map(this::toMessageDto)
                .toList();
    }

    @Transactional
    public ContactMessageDto updateInquiry(Long id, UpdateInquiryRequest req) {
        ContactMessage m = contactRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Inquiry not found."));
        m.setResolved(req.resolved());
        m.setAdminNote(req.adminNote() == null ? "" : req.adminNote().trim());
        return toMessageDto(contactRepository.save(m));
    }

    @Transactional
    public void deleteInquiry(Long id) {
        if (!contactRepository.existsById(id)) {
            throw new ResourceNotFoundException("Inquiry not found.");
        }
        contactRepository.deleteById(id);
    }

    // ==================== HELPERS ====================

    private AdminCategoryDto toCategoryDto(Category c) {
        long count = productRepository.countByCategoryId(c.getId());
        return new AdminCategoryDto(c.getId(), c.getName(), c.getSlug(), c.getImageUrl(), c.getDisplayOrder(), count);
    }

    private AdminUserDto toUserDto(User u) {
        List<Order> orders = orderRepository.findByUserIdOrderByCreatedAtDesc(u.getId());
        BigDecimal spent = orders.stream()
                .filter(o -> o.getStatus() != OrderStatus.CANCELLED)
                .map(Order::getTotalAmount)
                .reduce(BigDecimal.ZERO, BigDecimal::add);
        return new AdminUserDto(u.getId(), u.getFullName(), u.getEmail(), u.getPhone(), u.getRole(), u.isEnabled(), orders.size(), spent, u.getCreatedAt());
    }

    private ContactMessageDto toMessageDto(ContactMessage m) {
        return new ContactMessageDto(
                m.getId(), m.getName(), m.getEmail(), m.getPhone(),
                m.getSubject(), m.getMessage(), m.isResolved(), m.getAdminNote(), m.getCreatedAt()
        );
    }

    private String buildSlug(String name, String rawSlug) {
        if (rawSlug != null && !rawSlug.isBlank()) {
            return rawSlug.trim().toLowerCase();
        }
        return name.toLowerCase(Locale.ROOT)
                .replaceAll("[^a-z0-9]+", "-")
                .replaceAll("^-+|-+$", "");
    }
}
