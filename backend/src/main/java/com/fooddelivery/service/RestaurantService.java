package com.fooddelivery.service;

import com.fooddelivery.dto.response.RestaurantResponse;
import com.fooddelivery.entity.Restaurant;
import com.fooddelivery.exception.ResourceNotFoundException;
import com.fooddelivery.repository.RestaurantRepository;
import com.fooddelivery.repository.MenuItemRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;

import java.util.Comparator;
import java.util.List;
import java.util.stream.Collectors;

/**
 * Restaurant service — listing, searching, filtering, sorting.
 */
@Service
@RequiredArgsConstructor
@Slf4j
public class RestaurantService {

    private final RestaurantRepository restaurantRepository;

    // ─── List all active, sorted by rating ───────────────────────
    public List<RestaurantResponse> getAllRestaurants(String sortBy, Boolean vegOnly, String search) {
        List<Restaurant> restaurants;

        if (search != null && !search.isBlank()) {
            restaurants = restaurantRepository.searchRestaurants(search.trim());
        } else if (Boolean.TRUE.equals(vegOnly)) {
            restaurants = restaurantRepository.findWithVegFilter(true);
        } else {
            restaurants = restaurantRepository.findAllActiveOrderByRatingDesc();
        }

        // Apply sort
        if ("price_asc".equals(sortBy)) {
            restaurants.sort(Comparator.comparing(Restaurant::getMinOrderAmount));
        } else if ("price_desc".equals(sortBy)) {
            restaurants.sort(Comparator.comparing(Restaurant::getMinOrderAmount).reversed());
        } else if ("delivery_time".equals(sortBy)) {
            restaurants.sort(Comparator.comparing(Restaurant::getAvgDeliveryTime));
        }
        // Default: already sorted by rating DESC from repo

        return restaurants.stream()
                .map(this::toResponse)
                .collect(Collectors.toList());
    }

    // ─── Get single restaurant ────────────────────────────────────
    public RestaurantResponse getRestaurantById(Long id) {
        Restaurant r = restaurantRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Restaurant not found: " + id));
        return toResponse(r);
    }

    // ─── Mapping ──────────────────────────────────────────────────
    public RestaurantResponse toResponse(Restaurant r) {
        int menuCount = (r.getMenuItems() != null)
            ? (int) r.getMenuItems().stream().filter(m -> Boolean.TRUE.equals(m.getIsAvailable())).count()
            : 0;

        return RestaurantResponse.builder()
                .id(r.getId())
                .name(r.getName())
                .description(r.getDescription())
                .cuisineType(r.getCuisineType())
                .address(r.getAddress())
                .city(r.getCity())
                .logoUrl(r.getLogoUrl())
                .bannerUrl(r.getBannerUrl())
                .avgDeliveryTime(r.getAvgDeliveryTime())
                .minOrderAmount(r.getMinOrderAmount())
                .deliveryFee(r.getDeliveryFee())
                .isPureVeg(r.getIsPureVeg())
                .isOpen(r.getIsOpen())
                .avgRating(r.getAvgRating())
                .totalReviews(r.getTotalReviews())
                .menuItemCount(menuCount)
                .build();
    }
}
