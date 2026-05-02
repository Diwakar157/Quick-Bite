package com.fooddelivery.repository;

import com.fooddelivery.entity.Restaurant;
import org.springframework.data.jpa.repository.*;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;
import java.util.List;

@Repository
public interface RestaurantRepository extends JpaRepository<Restaurant, Long> {

    // Find all active restaurants sorted by avg_rating DESC
    @Query("SELECT r FROM Restaurant r WHERE r.isActive = true ORDER BY r.avgRating DESC")
    List<Restaurant> findAllActiveOrderByRatingDesc();

    // Filter by city + rating
    @Query("SELECT r FROM Restaurant r WHERE r.isActive = true AND LOWER(r.city) = LOWER(:city) ORDER BY r.avgRating DESC")
    List<Restaurant> findByCityOrderByRating(@Param("city") String city);

    // Pure veg filter
    @Query("SELECT r FROM Restaurant r WHERE r.isActive = true AND (:vegOnly = false OR r.isPureVeg = true) ORDER BY r.avgRating DESC")
    List<Restaurant> findWithVegFilter(@Param("vegOnly") boolean vegOnly);

    // Search by name
    @Query("SELECT r FROM Restaurant r WHERE r.isActive = true AND (LOWER(r.name) LIKE LOWER(CONCAT('%', :query, '%')) OR LOWER(r.cuisineType) LIKE LOWER(CONCAT('%', :query, '%'))) ORDER BY r.avgRating DESC")
    List<Restaurant> searchRestaurants(@Param("query") String query);

    // Owner's restaurants
    List<Restaurant> findByOwnerIdOrderByCreatedAtDesc(Long ownerId);

    // Update avg rating
    @Modifying
    @Query("UPDATE Restaurant r SET r.avgRating = :rating, r.totalReviews = :count WHERE r.id = :id")
    void updateRating(@Param("id") Long id, @Param("rating") java.math.BigDecimal rating, @Param("count") int count);
}
