package com.fooddelivery.controller;

import com.fooddelivery.entity.Delivery;
import com.fooddelivery.entity.User;
import com.fooddelivery.exception.ResourceNotFoundException;
import com.fooddelivery.repository.DeliveryRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;

/**
 * Delivery partner controller.
 * GET  /api/delivery/orders    — available & assigned orders
 * PUT  /api/delivery/{id}/status — update delivery status
 */
@RestController
@RequestMapping("/api/delivery")
@RequiredArgsConstructor
@PreAuthorize("hasAnyRole('DELIVERY_PARTNER','ADMIN')")
public class DeliveryController {

    private final DeliveryRepository deliveryRepository;

    @GetMapping("/orders")
    public ResponseEntity<List<Delivery>> getMyDeliveries(@AuthenticationPrincipal User user) {
        return ResponseEntity.ok(deliveryRepository.findActiveDeliveries(user.getId()));
    }

    @GetMapping("/unassigned")
    public ResponseEntity<List<Delivery>> getUnassigned() {
        return ResponseEntity.ok(deliveryRepository.findUnassignedDeliveries());
    }

    @PutMapping("/{id}/status")
    public ResponseEntity<Delivery> updateStatus(
            @PathVariable Long id,
            @RequestParam String status,
            @AuthenticationPrincipal User user) {

        Delivery delivery = deliveryRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Delivery not found"));

        delivery.setStatus(Delivery.DeliveryStatus.valueOf(status.toUpperCase()));

        if (delivery.getPartner() == null) {
            delivery.setPartner(user);
        }

        return ResponseEntity.ok(deliveryRepository.save(delivery));
    }
}
