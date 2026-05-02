package com.fooddelivery.service;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.mail.javamail.MimeMessageHelper;
import org.springframework.scheduling.annotation.Async;
import org.springframework.stereotype.Service;

import jakarta.mail.internet.MimeMessage;

/**
 * Async email service for sending OTPs and order notifications.
 */
@Service
@RequiredArgsConstructor
@Slf4j
public class EmailService {

    private final JavaMailSender mailSender;

    @Value("${spring.mail.username}")
    private String fromEmail;

    // ─── OTP Email ──────────────────────────────────────────────
    @Async
    public void sendOtpEmail(String toEmail, String otp, String purpose) {
        try {
            String subject = switch (purpose) {
                case "LOGIN"          -> "Your Login OTP - QuickBite";
                case "PASSWORD_RESET" -> "Password Reset OTP - QuickBite";
                default               -> "Verify Your Email - QuickBite";
            };

            String body = buildOtpEmailHtml(otp, purpose);
            sendHtmlEmail(toEmail, subject, body);
            log.info("OTP email sent to {}", toEmail);

        } catch (Exception e) {
            log.error("Failed to send OTP email to {}: {}", toEmail, e.getMessage());
        }
    }

    // ─── Order Confirmation Email ────────────────────────────────
    @Async
    public void sendOrderConfirmation(String toEmail, String orderNumber, String restaurantName) {
        try {
            String subject = "Order Confirmed! #" + orderNumber;
            String body = """
                <div style="font-family:Inter,sans-serif;max-width:600px;margin:auto;padding:20px;">
                  <div style="background:#FF5200;padding:20px;border-radius:10px 10px 0 0;text-align:center;">
                    <h1 style="color:white;margin:0;">QuickBite 🛵</h1>
                  </div>
                  <div style="background:#fff;padding:30px;border:1px solid #eee;border-radius:0 0 10px 10px;">
                    <h2 style="color:#282c3f;">Order Confirmed!</h2>
                    <p>Your order <strong>#%s</strong> from <strong>%s</strong> has been placed successfully.</p>
                    <p>We'll notify you when your food is on its way.</p>
                    <div style="margin:20px 0;padding:15px;background:#fff3ee;border-radius:8px;">
                      <p style="margin:0;color:#FF5200;">🕐 Estimated delivery: 30–45 minutes</p>
                    </div>
                    <p style="color:#93959f;font-size:13px;">Thank you for ordering with QuickBite!</p>
                  </div>
                </div>
                """.formatted(orderNumber, restaurantName);

            sendHtmlEmail(toEmail, subject, body);
        } catch (Exception e) {
            log.error("Failed to send order confirmation to {}: {}", toEmail, e.getMessage());
        }
    }

    // ─── Helpers ─────────────────────────────────────────────────
    private String buildOtpEmailHtml(String otp, String purpose) {
        String heading = purpose.equals("SIGNUP") ? "Verify Your Email" : "Your OTP Code";
        String desc    = purpose.equals("SIGNUP")
            ? "Use the OTP below to complete your registration on QuickBite."
            : "Use the OTP below to proceed. It expires in 5 minutes.";

        return """
            <div style="font-family:Inter,sans-serif;max-width:600px;margin:auto;padding:20px;">
              <div style="background:#FF5200;padding:20px;border-radius:10px 10px 0 0;text-align:center;">
                <h1 style="color:white;margin:0;">QuickBite 🛵</h1>
              </div>
              <div style="background:#fff;padding:30px;border:1px solid #eee;border-radius:0 0 10px 10px;">
                <h2 style="color:#282c3f;">%s</h2>
                <p style="color:#686b78;">%s</p>
                <div style="text-align:center;margin:30px 0;">
                  <div style="display:inline-block;background:#fff3ee;border:2px dashed #FF5200;border-radius:12px;padding:20px 40px;">
                    <span style="font-size:36px;font-weight:700;letter-spacing:10px;color:#FF5200;">%s</span>
                  </div>
                </div>
                <p style="color:#93959f;font-size:13px;text-align:center;">
                  ⏰ This OTP is valid for <strong>5 minutes</strong> only.<br/>
                  Do not share it with anyone.
                </p>
              </div>
            </div>
            """.formatted(heading, desc, otp);
    }

    private void sendHtmlEmail(String to, String subject, String htmlBody) throws Exception {
        MimeMessage message = mailSender.createMimeMessage();
        MimeMessageHelper helper = new MimeMessageHelper(message, true, "UTF-8");
        helper.setFrom(fromEmail, "QuickBite Food Delivery");
        helper.setTo(to);
        helper.setSubject(subject);
        helper.setText(htmlBody, true);
        mailSender.send(message);
    }
}
