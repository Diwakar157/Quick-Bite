package com.fooddelivery.controller;

import com.fooddelivery.dto.request.PaymentVerifyRequest;
import com.fooddelivery.dto.response.ApiResponse;
import com.fooddelivery.dto.response.PaymentOrderResponse;
import com.fooddelivery.entity.User;
import com.fooddelivery.service.PaymentService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/payment")
@RequiredArgsConstructor
public class PaymentController {

    private final PaymentService paymentService;

    @PostMapping("/create-order/{orderId}")
    public ResponseEntity<PaymentOrderResponse> createOrder(
            @PathVariable Long orderId,
            @AuthenticationPrincipal User user) {
        return ResponseEntity.ok(paymentService.createRazorpayOrder(orderId, user.getId()));
    }

    @PostMapping("/verify")
    public ResponseEntity<ApiResponse<String>> verifyPayment(
            @Valid @RequestBody PaymentVerifyRequest req,
            @AuthenticationPrincipal User user) {
        paymentService.verifyPayment(req, user.getId());
        return ResponseEntity.ok(ApiResponse.ok("Payment verified successfully!"));
    }
}
