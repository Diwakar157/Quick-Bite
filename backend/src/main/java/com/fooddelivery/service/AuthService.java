package com.fooddelivery.service;

import com.fooddelivery.dto.request.*;
import com.fooddelivery.dto.response.AuthResponse;
import com.fooddelivery.dto.response.ApiResponse;
import com.fooddelivery.entity.Otp;
import com.fooddelivery.entity.User;
import com.fooddelivery.exception.BadRequestException;
import com.fooddelivery.exception.ConflictException;
import com.fooddelivery.exception.ResourceNotFoundException;
import com.fooddelivery.repository.OtpRepository;
import com.fooddelivery.repository.UserRepository;
import com.fooddelivery.security.JwtUtils;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.security.SecureRandom;
import java.time.LocalDateTime;

/**
 * Authentication service: OTP generation, verification, user signup and login.
 */
@Service
@RequiredArgsConstructor
@Slf4j
public class AuthService {

    private final UserRepository userRepository;
    private final OtpRepository otpRepository;
    private final EmailService emailService;
    private final JwtUtils jwtUtils;
    private final PasswordEncoder passwordEncoder;
    private final AuthenticationManager authenticationManager;

    @Value("${app.otp.expiry.minutes:5}")
    private int otpExpiryMinutes;

    private static final SecureRandom RANDOM = new SecureRandom();

    // ─── Send OTP ────────────────────────────────────────────────
    @Transactional
    public ApiResponse<String> sendOtp(SendOtpRequest request) {
        String email  = request.getEmail().toLowerCase().trim();
        String purpose = request.getPurpose();

        if (purpose.equals("SIGNUP") && userRepository.existsByEmail(email)) {
            throw new ConflictException("Email already registered. Please login.");
        }
        if (purpose.equals("LOGIN") && !userRepository.existsByEmail(email)) {
            throw new ResourceNotFoundException("No account found with this email.");
        }

        // Invalidate old OTPs for this email+purpose
        otpRepository.invalidateAll(email, Otp.Purpose.valueOf(purpose));

        String code = generateOtp();
        Otp otp = Otp.builder()
                .email(email)
                .otpCode(passwordEncoder.encode(code)) // hash OTP before storing
                .purpose(Otp.Purpose.valueOf(purpose))
                .expiresAt(LocalDateTime.now().plusMinutes(otpExpiryMinutes))
                .build();
        otpRepository.save(otp);

        emailService.sendOtpEmail(email, code, purpose);
        log.info("OTP sent to {} for purpose {}", email, purpose);

        return ApiResponse.ok("OTP sent to " + maskEmail(email));
    }

    // ─── Verify OTP (just check, do not consume) ─────────────────
    public boolean verifyOtpInternal(String email, String code, String purpose) {
        Otp otp = otpRepository
            .findTopByEmailAndPurposeAndIsUsedFalseOrderByCreatedAtDesc(
                email.toLowerCase(), Otp.Purpose.valueOf(purpose))
            .orElseThrow(() -> new BadRequestException("OTP not found or already used. Please request a new one."));

        if (otp.isExpired()) {
            throw new BadRequestException("OTP has expired. Please request a new one.");
        }
        if (!passwordEncoder.matches(code, otp.getOtpCode())) {
            throw new BadRequestException("Invalid OTP. Please check and try again.");
        }
        return true;
    }

    // ─── Verify OTP (public, marks as used) ─────────────────────
    @Transactional
    public ApiResponse<String> verifyOtp(VerifyOtpRequest request) {
        verifyOtpInternal(request.getEmail(), request.getOtpCode(), request.getPurpose());
        return ApiResponse.ok("OTP verified successfully.");
    }

    // ─── Signup ──────────────────────────────────────────────────
    @Transactional
    public AuthResponse signup(SignupRequest request) {
        String email = request.getEmail().toLowerCase().trim();

        if (userRepository.existsByEmail(email)) {
            throw new ConflictException("Email already registered.");
        }

        // Validate OTP before creating user
        verifyOtpInternal(email, request.getOtpCode(), "SIGNUP");
        otpRepository.invalidateAll(email, Otp.Purpose.SIGNUP);

        User user = User.builder()
                .name(request.getName().trim())
                .email(email)
                .password(passwordEncoder.encode(request.getPassword()))
                .phone(request.getPhone())
                .address(request.getAddress())
                .role(User.Role.valueOf(request.getRole().toUpperCase()))
                .isEmailVerified(true)
                .build();

        user = userRepository.save(user);
        String token = jwtUtils.generateToken(user);

        log.info("New user registered: {} ({})", email, user.getRole());

        return buildAuthResponse(user, token);
    }

    // ─── Login ───────────────────────────────────────────────────
    public AuthResponse login(LoginRequest request) {
        authenticationManager.authenticate(
            new UsernamePasswordAuthenticationToken(
                request.getEmail().toLowerCase(),
                request.getPassword()
            )
        );

        User user = userRepository.findByEmail(request.getEmail().toLowerCase())
                .orElseThrow(() -> new ResourceNotFoundException("User not found."));

        String token = jwtUtils.generateToken(user);
        log.info("User logged in: {}", user.getEmail());

        return buildAuthResponse(user, token);
    }

    // ─── Helpers ─────────────────────────────────────────────────
    private String generateOtp() {
        return String.format("%06d", RANDOM.nextInt(1_000_000));
    }

    private String maskEmail(String email) {
        int atIdx = email.indexOf('@');
        if (atIdx <= 2) return email;
        return email.charAt(0) + "***" + email.substring(atIdx);
    }

    private AuthResponse buildAuthResponse(User user, String token) {
        return AuthResponse.builder()
                .token(token)
                .userId(user.getId())
                .name(user.getName())
                .email(user.getEmail())
                .role(user.getRole().name())
                .emailVerified(Boolean.TRUE.equals(user.getIsEmailVerified()))
                .build();
    }
}
