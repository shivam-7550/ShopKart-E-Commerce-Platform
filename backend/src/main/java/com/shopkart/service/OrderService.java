package com.shopkart.service;

import com.shopkart.dto.OrderDtos.*;
import com.shopkart.entity.*;
import com.shopkart.exception.BadRequestException;
import com.shopkart.exception.ResourceNotFoundException;
import com.shopkart.repository.*;
import com.shopkart.security.CurrentUser;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.Instant;
import java.time.LocalDate;
import java.util.List;
import java.util.UUID;

@Service
public class OrderService {

    private final OrderRepository orderRepository;
    private final CartItemRepository cartItemRepository;
    private final AddressRepository addressRepository;
    private final ProductRepository productRepository;
    private final UserRepository userRepository;
    private final CurrentUser currentUser;

    public OrderService(
            OrderRepository orderRepository,
            CartItemRepository cartItemRepository,
            AddressRepository addressRepository,
            ProductRepository productRepository,
            UserRepository userRepository,
            CurrentUser currentUser
    ) {
        this.orderRepository = orderRepository;
        this.cartItemRepository = cartItemRepository;
        this.addressRepository = addressRepository;
        this.productRepository = productRepository;
        this.userRepository = userRepository;
        this.currentUser = currentUser;
    }

    @Transactional
    public OrderDto placeOrderFromCart(PlaceOrderRequest req) {
        User user = currentUser.get();
        List<CartItem> cartItems = cartItemRepository.findByUserIdOrderByAddedAtDesc(user.getId());
        if (cartItems.isEmpty()) {
            throw new BadRequestException("Your cart is empty.");
        }

        Address address = addressRepository.findByIdAndUserId(req.addressId(), user.getId())
                .orElseThrow(() -> new ResourceNotFoundException("Selected delivery address not found."));

        Order order = createOrderSkeleton(user, address, req.paymentMethod());

        for (CartItem ci : cartItems) {
            addLineItemAndDecrementStock(order, ci.getProduct(), ci.getQuantity());
        }

        applyTotalsAndCoupon(order, req.couponCode());
        order = orderRepository.save(order);
        cartItemRepository.deleteByUserId(user.getId());
        return toDto(order);
    }

    @Transactional
    public OrderDto buyNow(BuyNowRequest req) {
        User user = currentUser.get();
        Product product = productRepository.findById(req.productId())
                .filter(Product::isActive)
                .orElseThrow(() -> new ResourceNotFoundException("Product not found."));

        Address address = addressRepository.findByIdAndUserId(req.addressId(), user.getId())
                .orElseThrow(() -> new ResourceNotFoundException("Selected delivery address not found."));

        Order order = createOrderSkeleton(user, address, req.paymentMethod());
        addLineItemAndDecrementStock(order, product, req.quantity());
        applyTotalsAndCoupon(order, req.couponCode());
        order = orderRepository.save(order);
        return toDto(order);
    }

    public List<OrderDto> getMyOrders() {
        User user = currentUser.get();
        return orderRepository.findByUserIdOrderByCreatedAtDesc(user.getId())
                .stream().map(this::toDto).toList();
    }

    public OrderDto getMyOrderById(Long orderId) {
        User user = currentUser.get();
        Order order = orderRepository.findByIdAndUserId(orderId, user.getId())
                .orElseThrow(() -> new ResourceNotFoundException("Order not found."));
        return toDto(order);
    }

    @Transactional
    public OrderDto cancelMyOrder(Long orderId) {
        User user = currentUser.get();
        Order order = orderRepository.findByIdAndUserId(orderId, user.getId())
                .orElseThrow(() -> new ResourceNotFoundException("Order not found."));

        if (order.getStatus() == OrderStatus.SHIPPED || order.getStatus() == OrderStatus.DELIVERED) {
            throw new BadRequestException("Orders that are shipped or delivered cannot be cancelled.");
        }
        if (order.getStatus() == OrderStatus.CANCELLED) {
            throw new BadRequestException("Order is already cancelled.");
        }

        order.setStatus(OrderStatus.CANCELLED);
        if (order.getPaymentStatus() == PaymentStatus.PAID) {
            order.setPaymentStatus(PaymentStatus.REFUNDED);
        }
        restoreStock(order);
        return toDto(orderRepository.save(order));
    }

    // ---- Admin operations ----

    public List<OrderDto> adminGetAllOrders() {
        return orderRepository.findAllByOrderByCreatedAtDesc().stream().map(this::toDto).toList();
    }

    @Transactional
    public OrderDto adminUpdateStatus(Long orderId, OrderStatus newStatus) {
        Order order = orderRepository.findById(orderId)
                .orElseThrow(() -> new ResourceNotFoundException("Order not found."));

        if (order.getStatus() == OrderStatus.CANCELLED) {
            throw new BadRequestException("Cannot change status of a cancelled order.");
        }
        if (newStatus == OrderStatus.CANCELLED) {
            restoreStock(order);
            if (order.getPaymentStatus() == PaymentStatus.PAID) {
                order.setPaymentStatus(PaymentStatus.REFUNDED);
            }
        }
        if (newStatus == OrderStatus.DELIVERED && order.getPaymentMethod() == PaymentMethod.COD) {
            order.setPaymentStatus(PaymentStatus.PAID);
        }
        order.setStatus(newStatus);
        return toDto(orderRepository.save(order));
    }

    public AdminStatsDto adminGetStats() {
        long products = productRepository.countByActiveTrue();
        List<Order> allOrders = orderRepository.findAll();
        long pending = allOrders.stream()
                .filter(o -> o.getStatus() == OrderStatus.PLACED || o.getStatus() == OrderStatus.CONFIRMED || o.getStatus() == OrderStatus.PACKED)
                .count();
        BigDecimal revenue = orderRepository.calculateTotalRevenue();
        return new AdminStatsDto(products, allOrders.size(), userRepository.count(), revenue, pending);
    }

    // ---- Helpers ----

    private Order createOrderSkeleton(User user, Address address, PaymentMethod method) {
        Order order = new Order();
        order.setOrderNumber("SK" + LocalDate.now().getYear() + UUID.randomUUID().toString().substring(0, 8).toUpperCase());
        order.setUser(user);
        order.setPaymentMethod(method);
        order.setStatus(OrderStatus.PLACED);
        // Online methods simulate successful gateway confirmation; COD remains PENDING until delivery
        if (method == PaymentMethod.COD) {
            order.setPaymentStatus(PaymentStatus.PENDING);
            order.setPaymentReference("COD-" + UUID.randomUUID().toString().substring(0, 8).toUpperCase());
        } else {
            order.setPaymentStatus(PaymentStatus.PAID);
            order.setPaymentReference("PAY-" + UUID.randomUUID().toString().substring(0, 10).toUpperCase());
        }
        order.setShippingName(address.getFullName());
        order.setShippingPhone(address.getPhone());
        String addrLine = address.getStreetAddress() + ", " + address.getLocality()
                + (address.getLandmark() != null && !address.getLandmark().isBlank() ? " (Near " + address.getLandmark() + ")" : "");
        order.setShippingAddressLine(addrLine);
        order.setShippingCity(address.getCity());
        order.setShippingState(address.getState());
        order.setShippingPincode(address.getPincode());
        order.setCreatedAt(Instant.now());
        order.setUpdatedAt(Instant.now());
        return order;
    }

    private void addLineItemAndDecrementStock(Order order, Product product, int qty) {
        if (qty <= 0) {
            throw new BadRequestException("Invalid item quantity.");
        }
        if (product.getStock() < qty) {
            throw new BadRequestException("Insufficient stock for \"" + product.getTitle() + "\". Only " + product.getStock() + " left.");
        }
        product.setStock(product.getStock() - qty);
        productRepository.save(product);

        OrderItem item = new OrderItem();
        item.setOrder(order);
        item.setProductId(product.getId());
        item.setProductTitle(product.getTitle());
        item.setProductBrand(product.getBrand());
        item.setProductThumbnail(product.getThumbnailUrl());
        item.setQuantity(qty);
        // Security: ALWAYS use authoritative database price, never client input
        item.setUnitPrice(product.getPrice());
        item.setUnitMrp(product.getMrp());
        item.setLineTotal(product.getPrice().multiply(BigDecimal.valueOf(qty)));
        order.getItems().add(item);
    }

    private void applyTotalsAndCoupon(Order order, String rawCoupon) {
        BigDecimal mrpTotal = BigDecimal.ZERO;
        BigDecimal subtotal = BigDecimal.ZERO;
        for (OrderItem item : order.getItems()) {
            mrpTotal = mrpTotal.add(item.getUnitMrp().multiply(BigDecimal.valueOf(item.getQuantity())));
            subtotal = subtotal.add(item.getLineTotal());
        }
        BigDecimal discountTotal = mrpTotal.subtract(subtotal);

        BigDecimal couponDiscount = BigDecimal.ZERO;
        String appliedCode = null;
        if (rawCoupon != null && !rawCoupon.isBlank()) {
            String code = rawCoupon.trim().toUpperCase();
            if (code.equals("SAVE10")) {
                couponDiscount = subtotal.multiply(new BigDecimal("0.10")).setScale(0, RoundingMode.DOWN);
                if (couponDiscount.compareTo(new BigDecimal("2000")) > 0) {
                    couponDiscount = new BigDecimal("2000");
                }
                appliedCode = code;
            } else if (code.equals("SHOP500") && subtotal.compareTo(new BigDecimal("2999")) >= 0) {
                couponDiscount = new BigDecimal("500");
                appliedCode = code;
            } else if (code.equals("WELCOME100") && subtotal.compareTo(new BigDecimal("499")) >= 0) {
                couponDiscount = new BigDecimal("100");
                appliedCode = code;
            } else {
                throw new BadRequestException("Invalid or ineligible coupon code.");
            }
        }

        BigDecimal afterCoupon = subtotal.subtract(couponDiscount).max(BigDecimal.ZERO);
        BigDecimal delivery = afterCoupon.compareTo(CartService.FREE_DELIVERY_THRESHOLD) >= 0
                ? BigDecimal.ZERO
                : CartService.DELIVERY_CHARGE;

        order.setMrpTotal(mrpTotal);
        order.setDiscountTotal(discountTotal);
        order.setCouponCode(appliedCode);
        order.setCouponDiscount(couponDiscount);
        order.setDeliveryCharge(delivery);
        order.setTotalAmount(afterCoupon.add(delivery));
    }

    private void restoreStock(Order order) {
        for (OrderItem item : order.getItems()) {
            productRepository.findById(item.getProductId()).ifPresent(p -> {
                p.setStock(p.getStock() + item.getQuantity());
                productRepository.save(p);
            });
        }
    }

    private OrderDto toDto(Order o) {
        List<OrderItemDto> items = o.getItems().stream()
                .map(i -> new OrderItemDto(
                        i.getId(), i.getProductId(), i.getProductTitle(), i.getProductBrand(),
                        i.getProductThumbnail(), i.getQuantity(), i.getUnitPrice(), i.getUnitMrp(), i.getLineTotal()
                )).toList();

        return new OrderDto(
                o.getId(),
                o.getOrderNumber(),
                o.getUser().getFullName(),
                o.getUser().getEmail(),
                o.getStatus(),
                o.getPaymentMethod(),
                o.getPaymentStatus(),
                o.getMrpTotal(),
                o.getDiscountTotal(),
                o.getCouponDiscount(),
                o.getCouponCode(),
                o.getDeliveryCharge(),
                o.getTotalAmount(),
                o.getShippingName(),
                o.getShippingPhone(),
                o.getShippingAddressLine(),
                o.getShippingCity(),
                o.getShippingState(),
                o.getShippingPincode(),
                o.getPaymentReference(),
                items,
                o.getCreatedAt(),
                o.getUpdatedAt()
        );
    }
}
