package com.fooddelivery.dto.request;
import jakarta.validation.constraints.*;
import lombok.Data;
import java.util.List;
@Data
public class CreateOrderRequest {
    @NotNull private Long restaurantId;
    @NotEmpty private List<OrderItemRequest> items;
    @NotBlank private String deliveryAddress;
    private String specialInstructions;

    @Data
    public static class OrderItemRequest {
        @NotNull private Long menuItemId;
        @Min(1) private int quantity;
        private String customization;
    }
}
