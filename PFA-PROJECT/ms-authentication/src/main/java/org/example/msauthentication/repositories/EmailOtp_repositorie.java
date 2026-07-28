package org.example.msauthentication.repositories;

import jakarta.transaction.Transactional;
import org.example.msauthentication.entities.EmailOtp;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;

import java.time.LocalDateTime;
import java.util.Optional;

public interface EmailOtp_repositorie extends JpaRepository<EmailOtp, String> {
    @Transactional
    @Modifying
    void deleteByEmail(String email);
    Optional<EmailOtp> findByEmail(String email);
    void deleteByExpirationDateBefore(LocalDateTime dateTime);
}
