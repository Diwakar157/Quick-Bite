package com.fooddelivery.repository;

import com.fooddelivery.entity.Otp;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;
import java.time.LocalDateTime;
import java.util.Optional;

@Repository
public interface OtpRepository extends JpaRepository<Otp, Long> {

    Optional<Otp> findTopByEmailAndPurposeAndIsUsedFalseOrderByCreatedAtDesc(
            String email, Otp.Purpose purpose);

    @Modifying
    @Query("UPDATE Otp o SET o.isUsed = true WHERE o.email = :email AND o.purpose = :purpose")
    void invalidateAll(@Param("email") String email, @Param("purpose") Otp.Purpose purpose);

    @Modifying
    @Query("DELETE FROM Otp o WHERE o.expiresAt < :now")
    void deleteExpiredOtps(@Param("now") LocalDateTime now);
}
