package com.fooddelivery.repository;
import com.fooddelivery.entity.Delivery;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;
import java.util.List;
import java.util.Optional;

@Repository
public interface DeliveryRepository extends JpaRepository<Delivery, Long> {
    Optional<Delivery> findByOrderId(Long orderId);
    List<Delivery> findByPartnerId(Long partnerId);
    @Query("SELECT d FROM Delivery d WHERE d.status = 'UNASSIGNED' ORDER BY d.createdAt ASC")
    List<Delivery> findUnassignedDeliveries();
    @Query("SELECT d FROM Delivery d WHERE d.partner.id = :pid AND d.status NOT IN ('DELIVERED','FAILED')")
    List<Delivery> findActiveDeliveries(@Param("pid") Long partnerId);
}
