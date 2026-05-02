package com.fooddelivery.dto.request;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import lombok.Data;
@Data
public class SendOtpRequest {
    @NotBlank @Email private String email;
    private String purpose = "SIGNUP";
}
