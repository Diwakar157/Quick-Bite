package com.fooddelivery.dto.response;
import lombok.*;
import java.math.BigDecimal;
@Data @Builder @AllArgsConstructor @NoArgsConstructor
public class RestaurantResponse {
    private Long id;
    private String name;
    private String description;
    private String cuisineType;
    private String address;
    private String city;
    private String logoUrl;
    private String bannerUrl;
    private Integer avgDeliveryTime;
    private BigDecimal minOrderAmount;
    private BigDecimal deliveryFee;
    private Boolean isPureVeg;
    private Boolean isOpen;
    private BigDecimal avgRating;
    private Integer totalReviews;
    private int menuItemCount;
}
