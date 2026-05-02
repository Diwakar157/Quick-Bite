package com.fooddelivery.service;

import com.fooddelivery.dto.response.MenuItemResponse;
import com.fooddelivery.dto.response.RestaurantResponse;
import com.fooddelivery.entity.MenuItem;
import com.fooddelivery.entity.Restaurant;
import com.fooddelivery.repository.MenuItemRepository;
import com.fooddelivery.repository.RestaurantRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;

import java.util.*;
import java.util.stream.Collectors;

/**
 * Recommendation engine:
 * - Personalized: based on user's order history
 * - Popular: most ordered items globally
 * - Trending restaurants: high rating + recently popular
 */
@Service
@RequiredArgsConstructor
@Slf4j
public class RecommendationService {

    private final MenuItemRepository menuItemRepository;
    private final RestaurantRepository restaurantRepository;
    private final MenuService menuService;
    private final RestaurantService restaurantService;

    /**
     * Combined recommendations for a customer.
     * Returns map with:
     *  - personalizedItems: items the user orders most
     *  - popularItems: globally popular
     *  - trendingRestaurants: top-rated active restaurants
     */
    public Map<String, Object> getRecommendations(Long customerId) {
        Map<String, Object> result = new LinkedHashMap<>();

        // 1. Personalized (user's frequently ordered)
        List<MenuItem> personalItems = menuItemRepository
                .findFrequentlyOrderedByCustomer(customerId, 6);

        if (!personalItems.isEmpty()) {
            result.put("personalizedItems", personalItems.stream()
                    .map(menuService::toResponse)
                    .collect(Collectors.toList()));
        }

        // 2. Popular items globally
        List<MenuItem> popularItems = menuItemRepository.findMostOrderedItems(8);
        result.put("popularItems", popularItems.stream()
                .map(menuService::toResponse)
                .collect(Collectors.toList()));

        // 3. Top restaurants
        List<Restaurant> topRestaurants = restaurantRepository
                .findAllActiveOrderByRatingDesc()
                .stream()
                .limit(6)
                .collect(Collectors.toList());
        result.put("trendingRestaurants", topRestaurants.stream()
                .map(restaurantService::toResponse)
                .collect(Collectors.toList()));

        log.debug("Recommendations generated for customer {}", customerId);
        return result;
    }
}
