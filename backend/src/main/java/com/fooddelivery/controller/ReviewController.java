package com.fooddelivery.controller;

import com.fooddelivery.dto.request.ReviewRequest;
import com.fooddelivery.dto.response.ApiResponse;
import com.fooddelivery.entity.*;
import com.fooddelivery.repository.*;
import com.fooddelivery.exception.*;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;
import java.math.BigDecimal;
import java.util.List;

@RestController
@RequestMapping("/api/reviews")
@RequiredArgsConstructor
public class ReviewController {

    private final ReviewRepository reviewRepository;
    private final RestaurantRepository restaurantRepository;
    private final OrderRepository orderRepository;

    @GetMapping("/{restaurantId}")
    public ResponseEntity<List<Review>> getReviews(@PathVariable Long restaurantId) {
        return ResponseEntity.ok(reviewRepository.findByRestaurantIdOrderByCreatedAtDesc(restaurantId));
    }

    @PostMapping
    @Transactional
    public ResponseEntity<ApiResponse<String>> addReview(
            @AuthenticationPrincipal User user,
            @Valid @RequestBody ReviewRequest req) {

        if (reviewRepository.findByCustomerIdAndOrderId(user.getId(), req.getOrderId()).isPresent()) {
            throw new ConflictException("You have already reviewed this order.");
        }

        Restaurant restaurant = restaurantRepository.findById(req.getRestaurantId())
                .orElseThrow(() -> new ResourceNotFoundException("Restaurant not found"));
        Order order = orderRepository.findById(req.getOrderId())
                .orElseThrow(() -> new ResourceNotFoundException("Order not found"));

        Review review = Review.builder()
                .customer(user)
                .restaurant(restaurant)
                .order(order)
                .rating(req.getRating())
                .comment(req.getComment())
                .foodRating(req.getFoodRating())
                .deliveryRating(req.getDeliveryRating())
                .build();
        reviewRepository.save(review);

        // Recalculate restaurant avg rating
        Double avg = reviewRepository.findAvgRatingByRestaurantId(req.getRestaurantId());
        Long count  = reviewRepository.countByRestaurantId(req.getRestaurantId());
        restaurantRepository.updateRating(req.getRestaurantId(),
                BigDecimal.valueOf(avg != null ? avg : 0), count.intValue());

        return ResponseEntity.ok(ApiResponse.ok("Review submitted successfully!"));
    }
}
