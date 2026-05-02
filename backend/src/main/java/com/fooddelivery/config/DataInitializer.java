package com.fooddelivery.config;

import com.fooddelivery.entity.Restaurant;
import com.fooddelivery.repository.RestaurantRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.boot.CommandLineRunner;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.util.List;
import java.util.Random;

@Component
@RequiredArgsConstructor
public class DataInitializer implements CommandLineRunner {

    private final RestaurantRepository restaurantRepository;

    @Override
    @Transactional
    public void run(String... args) throws Exception {
        List<Restaurant> restaurants = restaurantRepository.findAll();
        boolean updated = false;

        // Base location for Bangalore (MG Road area)
        double baseLat = 12.9716;
        double baseLng = 77.5946;
        Random random = new Random();

        for (Restaurant r : restaurants) {
            if (r.getLatitude() == null || r.getLongitude() == null) {
                // Add a small random offset to simulate different locations near MG Road
                double latOffset = (random.nextDouble() - 0.5) * 0.05; // ~5km range
                double lngOffset = (random.nextDouble() - 0.5) * 0.05;

                r.setLatitude(BigDecimal.valueOf(baseLat + latOffset));
                r.setLongitude(BigDecimal.valueOf(baseLng + lngOffset));
                updated = true;
            }
        }

        if (updated) {
            restaurantRepository.saveAll(restaurants);
            System.out.println("Initialized latitude and longitude for restaurants.");
        }
    }
}
