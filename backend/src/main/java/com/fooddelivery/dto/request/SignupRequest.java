package com.fooddelivery.dto.request;
import jakarta.validation.constraints.*;
import lombok.Data;
@Data
public class SignupRequest {
    @NotBlank @Size(min=2,max=100) private String name;
    @NotBlank @Email private String email;
    @NotBlank @Size(min=8) private String password;
    @Pattern(regexp="^[6-9]\\d{9}$") private String phone;
    private String address;
    @NotBlank @Size(min=6,max=6) private String otpCode;
    private String role = "CUSTOMER";
}
