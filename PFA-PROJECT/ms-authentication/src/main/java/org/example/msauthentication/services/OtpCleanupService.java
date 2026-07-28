package org.example.msauthentication.services;

import org.example.msauthentication.repositories.EmailOtp_repositorie;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import java.time.LocalDateTime;

@Service
public class OtpCleanupService {

    private final EmailOtp_repositorie otpRepository; // Remplace par ton vrai Repository

    public OtpCleanupService(EmailOtp_repositorie otpRepository) {
        this.otpRepository = otpRepository;
    }

    // S'exécute automatiquement TOUTES LES MINUTES (60000 millisecondes)
    @Scheduled(fixedRate = 52000)
    @Transactional
    public void deleteExpiredOtpCodes() {
        // Supprime tous les codes dont la date d'expiration est passée
        otpRepository.deleteByExpirationDateBefore(LocalDateTime.now());
    }
}
