package com.fooddelivery.dto.request;
import jakarta.validation.constraints.*;
import lombok.Data;
@Data
public class AddCartItemRequest {
    @NotNull private Long menuItemId;
    @NotNull private Long restaurantId;
    @Min(0) private int quantity = 1;
}
