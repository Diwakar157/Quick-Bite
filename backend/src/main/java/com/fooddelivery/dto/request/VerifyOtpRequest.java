package com.fooddelivery.dto.request;
import jakarta.validation.constraints.*;
import lombok.Data;
@Data
public class VerifyOtpRequest {
    @NotBlank @Email private String email;
    @NotBlank @Size(min=6,max=6) private String otpCode;
    private String purpose = "SIGNUP";
}
