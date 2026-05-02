package com.fooddelivery.service;

import com.fooddelivery.dto.response.MenuItemResponse;
import com.fooddelivery.entity.MenuItem;
import com.fooddelivery.exception.ResourceNotFoundException;
import com.fooddelivery.repository.MenuItemRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.math.BigDecimal;
import java.util.Comparator;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

/**
 * Menu service — filtering by veg/price, sorting.
 */
@Service
@RequiredArgsConstructor
public class MenuService {

    private final MenuItemRepository menuItemRepository;

    // ─── Get menu with filters ────────────────────────────────────
    public List<MenuItemResponse> getMenu(Long restaurantId, Boolean isVeg,
                                          BigDecimal minPrice, BigDecimal maxPrice,
                                          String sortBy) {
        List<MenuItem> items;

        if (isVeg != null || minPrice != null || maxPrice != null) {
            items = menuItemRepository.filterMenu(restaurantId, isVeg, minPrice, maxPrice);
        } else if ("price_asc".equals(sortBy)) {
            items = menuItemRepository.findByRestaurantSortedByPriceAsc(restaurantId);
        } else if ("price_desc".equals(sortBy)) {
            items = menuItemRepository.findByRestaurantSortedByPriceDesc(restaurantId);
        } else {
            items = menuItemRepository.findByRestaurantIdAndIsAvailableTrueOrderByCategoryDisplayOrderAsc(restaurantId);
        }

        return items.stream().map(this::toResponse).collect(Collectors.toList());
    }

    // ─── Get menu grouped by category ────────────────────────────
    public Map<String, List<MenuItemResponse>> getMenuGroupedByCategory(Long restaurantId) {
        List<MenuItem> items = menuItemRepository
            .findByRestaurantIdAndIsAvailableTrueOrderByCategoryDisplayOrderAsc(restaurantId);

        return items.stream()
            .map(this::toResponse)
            .collect(Collectors.groupingBy(
                m -> m.getCategoryName() != null ? m.getCategoryName() : "Other"
            ));
    }

    // ─── Get single item ──────────────────────────────────────────
    public MenuItemResponse getItemById(Long id) {
        MenuItem item = menuItemRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Menu item not found: " + id));
        return toResponse(item);
    }

    // ─── Mapping ──────────────────────────────────────────────────
    public MenuItemResponse toResponse(MenuItem m) {
        return MenuItemResponse.builder()
                .id(m.getId())
                .restaurantId(m.getRestaurant().getId())
                .categoryName(m.getCategory() != null ? m.getCategory().getName() : null)
                .name(m.getName())
                .description(m.getDescription())
                .price(m.getPrice())
                .discountedPrice(m.getDiscountedPrice())
                .imageUrl(m.getImageUrl())
                .isVeg(m.getIsVeg())
                .isAvailable(m.getIsAvailable())
                .isBestseller(m.getIsBestseller())
                .spiceLevel(m.getSpiceLevel() != null ? m.getSpiceLevel().name() : null)
                .prepTime(m.getPrepTime())
                .calories(m.getCalories())
                .build();
    }
}
