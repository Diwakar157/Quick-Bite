package com.fooddelivery.dto.response;
import lombok.*;
import java.math.BigDecimal;
import java.util.List;
@Data @Builder @AllArgsConstructor @NoArgsConstructor
public class CartResponse {
    private List<CartItemResponse> items;
    private BigDecimal subtotal;
    private BigDecimal deliveryFee;
    private BigDecimal taxes;
    private BigDecimal total;
    private Long restaurantId;
    private String restaurantName;
    private int itemCount;

    @Data @Builder @AllArgsConstructor @NoArgsConstructor
    public static class CartItemResponse {
        private Long cartItemId;
        private Long menuItemId;
        private String name;
        private String imageUrl;
        private BigDecimal price;
        private int quantity;
        private BigDecimal itemTotal;
        private Boolean isVeg;
    }
}
