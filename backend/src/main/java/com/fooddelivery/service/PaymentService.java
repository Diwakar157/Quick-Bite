package com.fooddelivery.service;

import com.fooddelivery.dto.request.PaymentVerifyRequest;
import com.fooddelivery.dto.response.PaymentOrderResponse;
import com.fooddelivery.entity.Order;
import com.fooddelivery.entity.Order.OrderStatus;
import com.fooddelivery.entity.Payment;
import com.fooddelivery.exception.BadRequestException;
import com.fooddelivery.exception.PaymentException;
import com.fooddelivery.exception.ResourceNotFoundException;
import com.fooddelivery.repository.OrderRepository;
import com.fooddelivery.repository.PaymentRepository;
import com.razorpay.RazorpayClient;
import com.razorpay.RazorpayException;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.json.JSONObject;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import javax.crypto.Mac;
import javax.crypto.spec.SecretKeySpec;
import java.math.BigDecimal;
import java.nio.charset.StandardCharsets;
import java.time.LocalDateTime;

/**
 * Razorpay payment integration service.
 * Handles order creation, payment verification using HMAC-SHA256 signature.
 */
@Service
@RequiredArgsConstructor
@Slf4j
public class PaymentService {

    private final RazorpayClient razorpayClient;
    private final OrderRepository orderRepository;
    private final PaymentRepository paymentRepository;

    @Value("${razorpay.key.id}")
    private String razorpayKeyId;

    @Value("${razorpay.key.secret}")
    private String razorpayKeySecret;

    // ─── Create Razorpay Order ────────────────────────────────────
    @Transactional
    public PaymentOrderResponse createRazorpayOrder(Long orderId, Long customerId) {
        Order order = orderRepository.findById(orderId)
                .orElseThrow(() -> new ResourceNotFoundException("Order not found: " + orderId));

        if (!order.getCustomer().getId().equals(customerId)) {
            throw new BadRequestException("Access denied.");
        }

        if (order.getStatus() != OrderStatus.PAYMENT_PENDING) {
            throw new BadRequestException("Order is not in PAYMENT_PENDING state.");
        }

        try {
            // Amount in paise (multiply by 100)
            int amountInPaise = order.getTotalAmount()
                    .multiply(BigDecimal.valueOf(100))
                    .intValue();

            JSONObject orderRequest = new JSONObject();
            orderRequest.put("amount", amountInPaise);
            orderRequest.put("currency", "INR");
            orderRequest.put("receipt", order.getOrderNumber());
            orderRequest.put("payment_capture", 1);

            JSONObject notes = new JSONObject();
            notes.put("order_number", order.getOrderNumber());
            notes.put("customer_id", customerId.toString());
            orderRequest.put("notes", notes);

            com.razorpay.Order rzpOrder = razorpayClient.orders.create(orderRequest);
            String razorpayOrderId = rzpOrder.get("id");

            // Persist payment record
            Payment payment = paymentRepository.findByOrderId(orderId)
                    .orElse(Payment.builder().order(order).build());
            payment.setRazorpayOrderId(razorpayOrderId);
            payment.setAmount(order.getTotalAmount());
            payment.setStatus(Payment.PaymentStatus.PENDING);
            paymentRepository.save(payment);

            log.info("Razorpay order created: {} for app order {}", razorpayOrderId, orderId);

            return PaymentOrderResponse.builder()
                    .razorpayOrderId(razorpayOrderId)
                    .amount(order.getTotalAmount())
                    .currency("INR")
                    .keyId(razorpayKeyId)
                    .appOrderId(orderId)
                    .customerName(order.getCustomer().getName())
                    .customerEmail(order.getCustomer().getEmail())
                    .customerPhone(order.getCustomer().getPhone())
                    .build();

        } catch (RazorpayException e) {
            log.error("Razorpay order creation failed: {}", e.getMessage());
            throw new PaymentException("Failed to initiate payment: " + e.getMessage());
        }
    }

    // ─── Verify Payment Signature ─────────────────────────────────
    @Transactional
    public boolean verifyPayment(PaymentVerifyRequest req, Long customerId) {
        // 1. Verify HMAC-SHA256 signature
        String generated = generateSignature(
            req.getRazorpayOrderId() + "|" + req.getRazorpayPaymentId(),
            razorpayKeySecret
        );

        if (!generated.equals(req.getRazorpaySignature())) {
            log.warn("Payment signature mismatch for Razorpay order {}", req.getRazorpayOrderId());
            handlePaymentFailure(req.getRazorpayOrderId(), "Signature verification failed");
            throw new PaymentException("Payment signature verification failed. Possible tampered request.");
        }

        // 2. Update payment record
        Payment payment = paymentRepository.findByRazorpayOrderId(req.getRazorpayOrderId())
                .orElseThrow(() -> new ResourceNotFoundException("Payment record not found."));

        payment.setRazorpayPaymentId(req.getRazorpayPaymentId());
        payment.setRazorpaySignature(req.getRazorpaySignature());
        payment.setStatus(Payment.PaymentStatus.SUCCESS);
        payment.setPaidAt(LocalDateTime.now());
        paymentRepository.save(payment);

        // 3. Update order status → PAID
        Order order = payment.getOrder();
        order.setStatus(OrderStatus.PAID);
        orderRepository.save(order);

        log.info("Payment verified successfully for order {}", order.getOrderNumber());
        return true;
    }

    // ─── Handle payment failure ───────────────────────────────────
    private void handlePaymentFailure(String razorpayOrderId, String reason) {
        paymentRepository.findByRazorpayOrderId(razorpayOrderId).ifPresent(p -> {
            p.setStatus(Payment.PaymentStatus.FAILED);
            p.setFailureReason(reason);
            paymentRepository.save(p);

            Order order = p.getOrder();
            order.setStatus(OrderStatus.CANCELLED);
            orderRepository.save(order);
        });
    }

    // ─── HMAC-SHA256 signature generator ─────────────────────────
    private String generateSignature(String data, String secret) {
        try {
            Mac sha256Hmac = Mac.getInstance("HmacSHA256");
            SecretKeySpec keySpec = new SecretKeySpec(
                secret.getBytes(StandardCharsets.UTF_8), "HmacSHA256");
            sha256Hmac.init(keySpec);
            byte[] result = sha256Hmac.doFinal(data.getBytes(StandardCharsets.UTF_8));
            StringBuilder hex = new StringBuilder();
            for (byte b : result) hex.append(String.format("%02x", b));
            return hex.toString();
        } catch (Exception e) {
            throw new PaymentException("Failed to generate signature: " + e.getMessage());
        }
    }
}
