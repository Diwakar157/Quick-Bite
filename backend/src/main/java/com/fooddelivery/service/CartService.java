package com.fooddelivery.service;

import com.fooddelivery.dto.request.AddCartItemRequest;
import com.fooddelivery.dto.response.CartResponse;
import com.fooddelivery.entity.*;
import com.fooddelivery.exception.BadRequestException;
import com.fooddelivery.exception.ResourceNotFoundException;
import com.fooddelivery.repository.*;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.util.List;
import java.util.Optional;
import java.util.stream.Collectors;

/**
 * Cart service — add/update/remove items, calculate totals.
 * Enforces single-restaurant cart rule.
 */
@Service
@RequiredArgsConstructor
public class CartService {

    private final CartItemRepository cartItemRepository;
    private final MenuItemRepository menuItemRepository;
    private final RestaurantRepository restaurantRepository;
    private final UserRepository userRepository;

    private static final BigDecimal TAX_RATE = new BigDecimal("0.05"); // 5%

    // ─── Get cart ─────────────────────────────────────────────────
    public CartResponse getCart(Long customerId) {
        List<CartItem> items = cartItemRepository.findByCustomerIdOrderByCreatedAtDesc(customerId);
        return buildCartResponse(items);
    }

    // ─── Add / update item ────────────────────────────────────────
    @Transactional
    public CartResponse addItem(Long customerId, AddCartItemRequest req) {
        MenuItem menuItem = menuItemRepository.findById(req.getMenuItemId())
                .orElseThrow(() -> new ResourceNotFoundException("Menu item not found"));

        if (!Boolean.TRUE.equals(menuItem.getIsAvailable())) {
            throw new BadRequestException("Item '" + menuItem.getName() + "' is currently unavailable.");
        }

        // Enforce single-restaurant rule
        List<CartItem> existingItems = cartItemRepository.findByCustomerIdOrderByCreatedAtDesc(customerId);
        if (!existingItems.isEmpty()) {
            Long cartRestaurantId = existingItems.get(0).getRestaurant().getId();
            if (!cartRestaurantId.equals(req.getRestaurantId())) {
                throw new BadRequestException(
                    "Your cart has items from a different restaurant. Please clear cart before adding items from a new restaurant.");
            }
        }

        if (req.getQuantity() == 0) {
            cartItemRepository.deleteByCustomerIdAndMenuItemId(customerId, req.getMenuItemId());
        } else {
            Optional<CartItem> existing = cartItemRepository
                    .findByCustomerIdAndMenuItemId(customerId, req.getMenuItemId());

            if (existing.isPresent()) {
                CartItem ci = existing.get();
                ci.setQuantity(req.getQuantity());
                cartItemRepository.save(ci);
            } else {
                User customer   = userRepository.getReferenceById(customerId);
                Restaurant rest = restaurantRepository.getReferenceById(req.getRestaurantId());

                CartItem ci = CartItem.builder()
                        .customer(customer)
                        .menuItem(menuItem)
                        .restaurant(rest)
                        .quantity(req.getQuantity())
                        .build();
                cartItemRepository.save(ci);
            }
        }

        return getCart(customerId);
    }

    // ─── Clear cart ───────────────────────────────────────────────
    @Transactional
    public void clearCart(Long customerId) {
        cartItemRepository.deleteByCustomerId(customerId);
    }

    // ─── Build response ───────────────────────────────────────────
    private CartResponse buildCartResponse(List<CartItem> items) {
        if (items.isEmpty()) {
            return CartResponse.builder()
                    .items(List.of())
                    .subtotal(BigDecimal.ZERO)
                    .deliveryFee(BigDecimal.ZERO)
                    .taxes(BigDecimal.ZERO)
                    .total(BigDecimal.ZERO)
                    .itemCount(0)
                    .build();
        }

        Restaurant restaurant = items.get(0).getRestaurant();

        List<CartResponse.CartItemResponse> responseItems = items.stream().map(ci -> {
            BigDecimal price     = ci.getMenuItem().getEffectivePrice();
            BigDecimal itemTotal = price.multiply(BigDecimal.valueOf(ci.getQuantity()));
            return CartResponse.CartItemResponse.builder()
                    .cartItemId(ci.getId())
                    .menuItemId(ci.getMenuItem().getId())
                    .name(ci.getMenuItem().getName())
                    .imageUrl(ci.getMenuItem().getImageUrl())
                    .price(price)
                    .quantity(ci.getQuantity())
                    .itemTotal(itemTotal)
                    .isVeg(ci.getMenuItem().getIsVeg())
                    .build();
        }).collect(Collectors.toList());

        BigDecimal subtotal    = responseItems.stream()
                .map(CartResponse.CartItemResponse::getItemTotal)
                .reduce(BigDecimal.ZERO, BigDecimal::add);

        BigDecimal deliveryFee = restaurant.getDeliveryFee();
        BigDecimal taxes       = subtotal.multiply(TAX_RATE).setScale(2, RoundingMode.HALF_UP);
        BigDecimal total       = subtotal.add(deliveryFee).add(taxes);

        return CartResponse.builder()
                .items(responseItems)
                .subtotal(subtotal)
                .deliveryFee(deliveryFee)
                .taxes(taxes)
                .total(total)
                .restaurantId(restaurant.getId())
                .restaurantName(restaurant.getName())
                .itemCount(items.stream().mapToInt(CartItem::getQuantity).sum())
                .build();
    }
}
