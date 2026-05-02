package com.fooddelivery.dto.response;
import lombok.*;
import java.math.BigDecimal;
@Data @Builder @AllArgsConstructor @NoArgsConstructor
public class MenuItemResponse {
    private Long id;
    private Long restaurantId;
    private String categoryName;
    private String name;
    private String description;
    private BigDecimal price;
    private BigDecimal discountedPrice;
    private String imageUrl;
    private Boolean isVeg;
    private Boolean isAvailable;
    private Boolean isBestseller;
    private String spiceLevel;
    private Integer prepTime;
    private Integer calories;
}
