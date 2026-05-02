package com.fooddelivery.dto.response;
import lombok.*;
import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;
@Data @Builder @AllArgsConstructor @NoArgsConstructor
public class OrderResponse {
    private Long id;
    private String orderNumber;
    private String status;
    private String restaurantName;
    private String restaurantLogoUrl;
    private List<OrderItemResponse> items;
    private BigDecimal subtotal;
    private BigDecimal deliveryFee;
    private BigDecimal taxes;
    private BigDecimal discount;
    private BigDecimal totalAmount;
    private String deliveryAddress;
    private Integer estimatedDeliveryTime;
    private String specialInstructions;
    private String paymentStatus;
    private LocalDateTime createdAt;
    private LocalDateTime actualDeliveryTime;

    @Data @Builder @AllArgsConstructor @NoArgsConstructor
    public static class OrderItemResponse {
        private Long menuItemId;
        private String itemName;
        private BigDecimal itemPrice;
        private int quantity;
        private BigDecimal subtotal;
        private String customization;
        private Boolean isVeg;
    }
}
