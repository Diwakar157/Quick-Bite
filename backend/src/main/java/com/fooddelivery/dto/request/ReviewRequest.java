package com.fooddelivery.dto.request;
import jakarta.validation.constraints.*;
import lombok.Data;
@Data
public class ReviewRequest {
    @NotNull private Long restaurantId;
    @NotNull private Long orderId;
    @Min(1) @Max(5) @NotNull private Integer rating;
    private String comment;
    @Min(1) @Max(5) private Integer foodRating;
    @Min(1) @Max(5) private Integer deliveryRating;
}
