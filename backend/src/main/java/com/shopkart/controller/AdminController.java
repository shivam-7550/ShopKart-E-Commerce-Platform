package com.shopkart.controller;

import com.shopkart.dto.AdminDtos.*;
import com.shopkart.dto.OrderDtos.*;
import com.shopkart.dto.ProductDtos.*;
import com.shopkart.service.AdminService;
import com.shopkart.service.OrderService;
import com.shopkart.service.ProductService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/admin")
@PreAuthorize("hasRole('ADMIN')")
public class AdminController {

    private final ProductService productService;
    private final OrderService orderService;
    private final AdminService adminService;

    public AdminController(ProductService productService, OrderService orderService, AdminService adminService) {
        this.productService = productService;
        this.orderService = orderService;
        this.adminService = adminService;
    }

    // ---- Dashboard Analytics ----
    @GetMapping("/stats")
    public DashboardStatsDto stats() {
        return adminService.getDashboardStats();
    }

    // ---- Products ----
    @GetMapping("/products")
    public List<ProductDetailDto> allProducts() {
        return productService.adminGetAllProducts();
    }

    @PostMapping("/products")
    public ResponseEntity<ProductDetailDto> createProduct(@Valid @RequestBody AdminProductRequest req) {
        return ResponseEntity.status(HttpStatus.CREATED).body(productService.createProduct(req));
    }

    @PutMapping("/products/{id}")
    public ProductDetailDto updateProduct(@PathVariable Long id, @Valid @RequestBody AdminProductRequest req) {
        return productService.updateProduct(id, req);
    }

    @PatchMapping("/products/{id}/stock")
    public ProductDetailDto updateStock(@PathVariable Long id, @Valid @RequestBody UpdateStockRequest req) {
        return adminService.updateProductStock(id, req.stock());
    }

    @PatchMapping("/products/{id}/toggle-active")
    public ProductDetailDto toggleProductActive(@PathVariable Long id) {
        return adminService.toggleProductActive(id);
    }

    @DeleteMapping("/products/{id}")
    public ResponseEntity<Void> deleteProduct(@PathVariable Long id) {
        productService.deleteProduct(id);
        return ResponseEntity.noContent().build();
    }

    // ---- Categories ----
    @GetMapping("/categories")
    public List<AdminCategoryDto> allCategories() {
        return adminService.getAllCategories();
    }

    @PostMapping("/categories")
    public ResponseEntity<AdminCategoryDto> createCategory(@Valid @RequestBody AdminCategoryRequest req) {
        return ResponseEntity.status(HttpStatus.CREATED).body(adminService.createCategory(req));
    }

    @PutMapping("/categories/{id}")
    public AdminCategoryDto updateCategory(@PathVariable Long id, @Valid @RequestBody AdminCategoryRequest req) {
        return adminService.updateCategory(id, req);
    }

    @DeleteMapping("/categories/{id}")
    public ResponseEntity<Void> deleteCategory(@PathVariable Long id) {
        adminService.deleteCategory(id);
        return ResponseEntity.noContent().build();
    }

    // ---- Orders ----
    @GetMapping("/orders")
    public List<OrderDto> allOrders() {
        return orderService.adminGetAllOrders();
    }

    @PatchMapping("/orders/{id}/status")
    public OrderDto updateOrderStatus(@PathVariable Long id, @Valid @RequestBody UpdateOrderStatusRequest req) {
        return orderService.adminUpdateStatus(id, req.status());
    }

    // ---- Users / Customers ----
    @GetMapping("/users")
    public List<AdminUserDto> allUsers() {
        return adminService.getAllUsers();
    }

    @PatchMapping("/users/{id}/toggle-enabled")
    public AdminUserDto toggleUserEnabled(@PathVariable Long id) {
        return adminService.toggleUserEnabled(id);
    }

    @PatchMapping("/users/{id}/role")
    public AdminUserDto updateUserRole(@PathVariable Long id, @Valid @RequestBody UpdateUserRoleRequest req) {
        return adminService.updateUserRole(id, req.role());
    }

    // ---- Reviews Moderation ----
    @GetMapping("/reviews")
    public List<AdminReviewDto> allReviews() {
        return adminService.getAllReviews();
    }

    @DeleteMapping("/reviews/{id}")
    public ResponseEntity<Void> deleteReview(@PathVariable Long id) {
        adminService.deleteReview(id);
        return ResponseEntity.noContent().build();
    }

    // ---- Contact Inquiries ----
    @GetMapping("/inquiries")
    public List<ContactMessageDto> allInquiries() {
        return adminService.getAllInquiries();
    }

    @PatchMapping("/inquiries/{id}")
    public ContactMessageDto updateInquiry(@PathVariable Long id, @Valid @RequestBody UpdateInquiryRequest req) {
        return adminService.updateInquiry(id, req);
    }

    @DeleteMapping("/inquiries/{id}")
    public ResponseEntity<Void> deleteInquiry(@PathVariable Long id) {
        adminService.deleteInquiry(id);
        return ResponseEntity.noContent().build();
    }
}
