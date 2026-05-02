package com.fooddelivery.service;

import com.fooddelivery.repository.OtpRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;

/**
 * Scheduled service to purge expired OTP records daily.
 */
@Service
@RequiredArgsConstructor
@Slf4j
public class OtpCleanupService {

    private final OtpRepository otpRepository;

    @Scheduled(cron = "0 0 2 * * *") // 2 AM daily
    @Transactional
    public void cleanExpiredOtps() {
        otpRepository.deleteExpiredOtps(LocalDateTime.now());
        log.info("Expired OTPs purged");
    }
}
