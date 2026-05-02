package com.fooddelivery.dto.response;
import lombok.*;
import java.math.BigDecimal;
@Data @Builder @AllArgsConstructor @NoArgsConstructor
public class PaymentOrderResponse {
    private String razorpayOrderId;
    private BigDecimal amount;
    private String currency;
    private String keyId;
    private Long appOrderId;
    private String customerName;
    private String customerEmail;
    private String customerPhone;
}
