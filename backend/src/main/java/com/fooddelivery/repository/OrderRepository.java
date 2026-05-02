package com.fooddelivery.repository;

import com.fooddelivery.entity.Order;
import com.fooddelivery.entity.Order.OrderStatus;
import org.springframework.data.jpa.repository.*;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;
import java.util.List;
import java.util.Optional;

@Repository
public interface OrderRepository extends JpaRepository<Order, Long> {

    List<Order> findByCustomerIdOrderByCreatedAtDesc(Long customerId);
    List<Order> findByRestaurantIdOrderByCreatedAtDesc(Long restaurantId);
    List<Order> findByStatusOrderByCreatedAtDesc(OrderStatus status);
    Optional<Order> findByOrderNumber(String orderNumber);

    @Query("SELECT o FROM Order o WHERE o.restaurant.id = :rid AND o.status IN :statuses ORDER BY o.createdAt DESC")
    List<Order> findActiveOrdersForRestaurant(@Param("rid") Long restaurantId, @Param("statuses") List<OrderStatus> statuses);

    @Query("SELECT COUNT(o) FROM Order o WHERE o.restaurant.id = :rid AND o.status = 'DELIVERED'")
    Long countDeliveredByRestaurant(@Param("rid") Long restaurantId);

    @Query("SELECT SUM(o.totalAmount) FROM Order o WHERE o.restaurant.id = :rid AND o.status = 'DELIVERED'")
    java.math.BigDecimal sumRevenueByRestaurant(@Param("rid") Long restaurantId);
}
