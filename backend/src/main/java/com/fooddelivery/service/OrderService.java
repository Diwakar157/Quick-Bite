package com.fooddelivery.service;

import com.fooddelivery.dto.request.CreateOrderRequest;
import com.fooddelivery.dto.response.OrderResponse;
import com.fooddelivery.entity.*;
import com.fooddelivery.entity.Order.OrderStatus;
import com.fooddelivery.exception.BadRequestException;
import com.fooddelivery.exception.ResourceNotFoundException;
import com.fooddelivery.repository.*;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.LocalDateTime;
import java.util.*;
import java.util.concurrent.atomic.AtomicLong;
import java.util.stream.Collectors;

/**
 * Order service — creation, status transitions, retrieval.
 */
@Service
@RequiredArgsConstructor
@Slf4j
public class OrderService {

    private final OrderRepository orderRepository;
    private final MenuItemRepository menuItemRepository;
    private final RestaurantRepository restaurantRepository;
    private final UserRepository userRepository;
    private final DeliveryRepository deliveryRepository;
    private final CartService cartService;
    private final EmailService emailService;

    private static final BigDecimal TAX_RATE  = new BigDecimal("0.05");
    private static final AtomicLong SEQ       = new AtomicLong(System.currentTimeMillis() % 100000);

    // ─── Create order ─────────────────────────────────────────────
    @Transactional
    public OrderResponse createOrder(Long customerId, CreateOrderRequest req) {
        Restaurant restaurant = restaurantRepository.findById(req.getRestaurantId())
                .orElseThrow(() -> new ResourceNotFoundException("Restaurant not found"));

        if (!Boolean.TRUE.equals(restaurant.getIsOpen())) {
            throw new BadRequestException("Restaurant is currently closed.");
        }

        User customer = userRepository.getReferenceById(customerId);

        // Validate and build order items
        List<OrderItem> orderItems = new ArrayList<>();
        BigDecimal subtotal = BigDecimal.ZERO;

        for (CreateOrderRequest.OrderItemRequest itemReq : req.getItems()) {
            MenuItem menuItem = menuItemRepository.findById(itemReq.getMenuItemId())
                    .orElseThrow(() -> new ResourceNotFoundException("Menu item not found: " + itemReq.getMenuItemId()));

            if (!menuItem.getRestaurant().getId().equals(req.getRestaurantId())) {
                throw new BadRequestException("Item " + menuItem.getName() + " does not belong to this restaurant.");
            }
            if (!Boolean.TRUE.equals(menuItem.getIsAvailable())) {
                throw new BadRequestException("Item '" + menuItem.getName() + "' is currently unavailable.");
            }

            BigDecimal price  = menuItem.getEffectivePrice();
            BigDecimal itemSubtotal = price.multiply(BigDecimal.valueOf(itemReq.getQuantity()));
            subtotal = subtotal.add(itemSubtotal);

            OrderItem oi = OrderItem.builder()
                    .menuItem(menuItem)
                    .itemName(menuItem.getName())
                    .itemPrice(price)
                    .quantity(itemReq.getQuantity())
                    .customization(itemReq.getCustomization())
                    .subtotal(itemSubtotal)
                    .build();
            orderItems.add(oi);
        }

        // Validate minimum order amount
        if (subtotal.compareTo(restaurant.getMinOrderAmount()) < 0) {
            throw new BadRequestException(
                "Minimum order amount is ₹" + restaurant.getMinOrderAmount() + ". Current total: ₹" + subtotal);
        }

        BigDecimal deliveryFee = restaurant.getDeliveryFee();
        BigDecimal taxes       = subtotal.multiply(TAX_RATE).setScale(2, RoundingMode.HALF_UP);
        BigDecimal total       = subtotal.add(deliveryFee).add(taxes);

        Order order = Order.builder()
                .orderNumber(generateOrderNumber())
                .customer(customer)
                .restaurant(restaurant)
                .status(OrderStatus.PAYMENT_PENDING)
                .deliveryAddress(req.getDeliveryAddress())
                .subtotal(subtotal)
                .deliveryFee(deliveryFee)
                .taxes(taxes)
                .totalAmount(total)
                .specialInstructions(req.getSpecialInstructions())
                .estimatedDeliveryTime(restaurant.getAvgDeliveryTime() + 15)
                .build();

        order = orderRepository.save(order);

        for (OrderItem oi : orderItems) {
            oi.setOrder(order);
        }
        order.setOrderItems(orderItems);
        order = orderRepository.save(order);

        // Clear cart
        cartService.clearCart(customerId);

        log.info("Order created: {} for customer {}", order.getOrderNumber(), customerId);
        return toResponse(order);
    }

    // ─── Get orders for customer ─────────────────────────────────
    public List<OrderResponse> getCustomerOrders(Long customerId) {
        return orderRepository.findByCustomerIdOrderByCreatedAtDesc(customerId)
                .stream().map(this::toResponse).collect(Collectors.toList());
    }

    // ─── Get single order ─────────────────────────────────────────
    public OrderResponse getOrderById(Long orderId, Long customerId) {
        Order order = orderRepository.findById(orderId)
                .orElseThrow(() -> new ResourceNotFoundException("Order not found"));
        if (!order.getCustomer().getId().equals(customerId)) {
            throw new BadRequestException("Access denied.");
        }
        return toResponse(order);
    }

    // ─── Update order status (restaurant owner / admin) ──────────
    @Transactional
    public OrderResponse updateStatus(Long orderId, String status) {
        Order order = orderRepository.findById(orderId)
                .orElseThrow(() -> new ResourceNotFoundException("Order not found"));

        OrderStatus newStatus = OrderStatus.valueOf(status.toUpperCase());
        validateStatusTransition(order.getStatus(), newStatus);
        order.setStatus(newStatus);

        if (newStatus == OrderStatus.DELIVERED) {
            order.setActualDeliveryTime(LocalDateTime.now());
            emailService.sendOrderConfirmation(
                order.getCustomer().getEmail(),
                order.getOrderNumber(),
                order.getRestaurant().getName()
            );
        }

        // Auto-assign delivery partner when ACCEPTED
        if (newStatus == OrderStatus.ACCEPTED) {
            autoAssignDeliveryPartner(order);
        }

        order = orderRepository.save(order);
        return toResponse(order);
    }

    // ─── Auto-assign delivery partner ────────────────────────────
    private void autoAssignDeliveryPartner(Order order) {
        // Check if delivery record exists
        deliveryRepository.findByOrderId(order.getId()).ifPresentOrElse(
            d -> log.info("Delivery already exists for order {}", order.getId()),
            () -> {
                Delivery delivery = Delivery.builder()
                        .order(order)
                        .status(Delivery.DeliveryStatus.UNASSIGNED)
                        .build();
                deliveryRepository.save(delivery);
                log.info("Delivery record created for order {}", order.getId());
            }
        );
    }

    // ─── Status transition validation ────────────────────────────
    private void validateStatusTransition(OrderStatus current, OrderStatus next) {
        Map<OrderStatus, List<OrderStatus>> allowed = Map.of(
            OrderStatus.PAYMENT_PENDING, List.of(OrderStatus.PAID, OrderStatus.CANCELLED),
            OrderStatus.PAID,            List.of(OrderStatus.ACCEPTED, OrderStatus.CANCELLED),
            OrderStatus.ACCEPTED,        List.of(OrderStatus.PREPARING),
            OrderStatus.PREPARING,       List.of(OrderStatus.OUT_FOR_DELIVERY),
            OrderStatus.OUT_FOR_DELIVERY,List.of(OrderStatus.DELIVERED),
            OrderStatus.DELIVERED,       List.of(),
            OrderStatus.CANCELLED,       List.of(OrderStatus.REFUNDED)
        );

        List<OrderStatus> allowedNext = allowed.getOrDefault(current, List.of());
        if (!allowedNext.contains(next)) {
            throw new BadRequestException(
                "Cannot transition order from " + current + " to " + next);
        }
    }

    // ─── Generate unique order number ────────────────────────────
    private String generateOrderNumber() {
        return "QB" + System.currentTimeMillis() % 100000 + SEQ.incrementAndGet() % 1000;
    }

    // ─── Map to response ─────────────────────────────────────────
    public OrderResponse toResponse(Order o) {
        List<OrderResponse.OrderItemResponse> items = o.getOrderItems() != null
            ? o.getOrderItems().stream().map(oi -> OrderResponse.OrderItemResponse.builder()
                .menuItemId(oi.getMenuItem().getId())
                .itemName(oi.getItemName())
                .itemPrice(oi.getItemPrice())
                .quantity(oi.getQuantity())
                .subtotal(oi.getSubtotal())
                .customization(oi.getCustomization())
                .isVeg(oi.getMenuItem().getIsVeg())
                .build()
            ).collect(Collectors.toList())
            : List.of();

        String paymentStatus = null;
        if (o.getPayment() != null) {
            paymentStatus = o.getPayment().getStatus().name();
        }

        return OrderResponse.builder()
                .id(o.getId())
                .orderNumber(o.getOrderNumber())
                .status(o.getStatus().name())
                .restaurantName(o.getRestaurant().getName())
                .restaurantLogoUrl(o.getRestaurant().getLogoUrl())
                .items(items)
                .subtotal(o.getSubtotal())
                .deliveryFee(o.getDeliveryFee())
                .taxes(o.getTaxes())
                .discount(o.getDiscount())
                .totalAmount(o.getTotalAmount())
                .deliveryAddress(o.getDeliveryAddress())
                .estimatedDeliveryTime(o.getEstimatedDeliveryTime())
                .specialInstructions(o.getSpecialInstructions())
                .paymentStatus(paymentStatus)
                .createdAt(o.getCreatedAt())
                .actualDeliveryTime(o.getActualDeliveryTime())
                .build();
    }
}
