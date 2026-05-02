package com.fooddelivery.controller;

import com.fooddelivery.dto.response.MenuItemResponse;
import com.fooddelivery.service.MenuService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import java.math.BigDecimal;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/menu")
@RequiredArgsConstructor
public class MenuController {

    private final MenuService menuService;

    @GetMapping("/{restaurantId}")
    public ResponseEntity<List<MenuItemResponse>> getMenu(
            @PathVariable Long restaurantId,
            @RequestParam(required=false) Boolean isVeg,
            @RequestParam(required=false) BigDecimal minPrice,
            @RequestParam(required=false) BigDecimal maxPrice,
            @RequestParam(required=false) String sortBy) {
        return ResponseEntity.ok(menuService.getMenu(restaurantId, isVeg, minPrice, maxPrice, sortBy));
    }

    @GetMapping("/{restaurantId}/grouped")
    public ResponseEntity<Map<String, List<MenuItemResponse>>> getMenuGrouped(@PathVariable Long restaurantId) {
        return ResponseEntity.ok(menuService.getMenuGroupedByCategory(restaurantId));
    }
}
