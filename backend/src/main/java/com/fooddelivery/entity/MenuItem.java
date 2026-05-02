package com.fooddelivery.entity;

import jakarta.persistence.*;
import lombok.*;
import java.math.BigDecimal;
import java.time.LocalDateTime;

/**
 * Menu item with veg/non-veg support, price, availability and spice levels.
 */
@Entity
@Table(name = "menu_items",
       indexes = {
           @Index(name = "idx_menu_veg", columnList = "is_veg"),
           @Index(name = "idx_menu_price", columnList = "price"),
           @Index(name = "idx_menu_available", columnList = "is_available")
       })
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class MenuItem {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "restaurant_id", nullable = false)
    private Restaurant restaurant;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "category_id")
    private MenuCategory category;

    @Column(nullable = false, length = 200)
    private String name;

    @Column(columnDefinition = "TEXT")
    private String description;

    @Column(nullable = false, precision = 10, scale = 2)
    private BigDecimal price;

    @Column(name = "discounted_price", precision = 10, scale = 2)
    private BigDecimal discountedPrice;

    @Column(name = "image_url", length = 500)
    private String imageUrl;

    @Column(name = "is_veg", nullable = false)
    @Builder.Default
    private Boolean isVeg = true;

    @Column(name = "is_available")
    @Builder.Default
    private Boolean isAvailable = true;

    @Column(name = "is_bestseller")
    @Builder.Default
    private Boolean isBestseller = false;

    @Enumerated(EnumType.STRING)
    @Column(name = "spice_level")
    @Builder.Default
    private SpiceLevel spiceLevel = SpiceLevel.MEDIUM;

    @Column(name = "prep_time")
    @Builder.Default
    private Integer prepTime = 15;

    private Integer calories;

    @Column(name = "created_at", updatable = false)
    private LocalDateTime createdAt;

    @Column(name = "updated_at")
    private LocalDateTime updatedAt;

    @PrePersist
    protected void onCreate() {
        createdAt = LocalDateTime.now();
        updatedAt = LocalDateTime.now();
    }

    @PreUpdate
    protected void onUpdate() {
        updatedAt = LocalDateTime.now();
    }

    public BigDecimal getEffectivePrice() {
        return (discountedPrice != null) ? discountedPrice : price;
    }

    public enum SpiceLevel {
        MILD, MEDIUM, HOT, EXTRA_HOT
    }
}
