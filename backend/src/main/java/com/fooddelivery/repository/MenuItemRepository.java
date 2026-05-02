package com.fooddelivery.repository;

import com.fooddelivery.entity.MenuItem;
import org.springframework.data.jpa.repository.*;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;
import java.math.BigDecimal;
import java.util.List;

@Repository
public interface MenuItemRepository extends JpaRepository<MenuItem, Long> {

    List<MenuItem> findByRestaurantIdAndIsAvailableTrueOrderByCategoryDisplayOrderAsc(Long restaurantId);

    @Query("SELECT m FROM MenuItem m WHERE m.restaurant.id = :rid AND m.isAvailable = true AND (:isVeg IS NULL OR m.isVeg = :isVeg) AND (:min IS NULL OR m.price >= :min) AND (:max IS NULL OR m.price <= :max)")
    List<MenuItem> filterMenu(@Param("rid") Long restaurantId, @Param("isVeg") Boolean isVeg,
                              @Param("min") BigDecimal min, @Param("max") BigDecimal max);

    @Query("SELECT m FROM MenuItem m WHERE m.restaurant.id = :rid AND m.isAvailable = true ORDER BY m.price ASC")
    List<MenuItem> findByRestaurantSortedByPriceAsc(@Param("rid") Long restaurantId);

    @Query("SELECT m FROM MenuItem m WHERE m.restaurant.id = :rid AND m.isAvailable = true ORDER BY m.price DESC")
    List<MenuItem> findByRestaurantSortedByPriceDesc(@Param("rid") Long restaurantId);

    // For recommendations: get frequently ordered items globally
    @Query(value = "SELECT mi.* FROM menu_items mi JOIN order_items oi ON oi.menu_item_id = mi.id " +
                   "GROUP BY mi.id ORDER BY COUNT(oi.id) DESC LIMIT :limit", nativeQuery = true)
    List<MenuItem> findMostOrderedItems(@Param("limit") int limit);

    // Items ordered by a specific customer
    @Query(value = "SELECT mi.* FROM menu_items mi JOIN order_items oi ON oi.menu_item_id = mi.id " +
                   "JOIN orders o ON o.id = oi.order_id WHERE o.customer_id = :customerId " +
                   "GROUP BY mi.id ORDER BY COUNT(oi.id) DESC LIMIT :limit", nativeQuery = true)
    List<MenuItem> findFrequentlyOrderedByCustomer(@Param("customerId") Long customerId, @Param("limit") int limit);
}
