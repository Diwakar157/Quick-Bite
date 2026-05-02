package com.fooddelivery.repository;
import com.fooddelivery.entity.CartItem;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.List;
import java.util.Optional;

@Repository
public interface CartItemRepository extends JpaRepository<CartItem, Long> {
    List<CartItem> findByCustomerIdOrderByCreatedAtDesc(Long customerId);
    Optional<CartItem> findByCustomerIdAndMenuItemId(Long customerId, Long menuItemId);
    void deleteByCustomerId(Long customerId);
    void deleteByCustomerIdAndMenuItemId(Long customerId, Long menuItemId);
}
