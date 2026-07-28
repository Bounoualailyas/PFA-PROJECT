package org.example.msauthentication.services;

import org.example.msauthentication.entities.EmailOtp;
import org.example.msauthentication.repositories.EmailOtp_repositorie;
import org.springframework.stereotype.Service;

import java.security.SecureRandom;
import java.time.LocalDateTime;
import java.util.Optional;

@Service
public class Otp_service_implement implements Otp_service {

    private final EmailOtp_repositorie emailOtp_repositorie;

    public Otp_service_implement(EmailOtp_repositorie emailOtp_repositorie) {
        this.emailOtp_repositorie = emailOtp_repositorie;
    }

    @Override
    public String generateOtp() {
        SecureRandom random = new SecureRandom();
        int otp = 100000 + random.nextInt(900000);
        return String.valueOf(otp);
    }

    @Override
    public void saveOtp(String email, String code) {
        emailOtp_repositorie.deleteByEmail(email);

        EmailOtp emailOtp = new EmailOtp();

        emailOtp.setEmail(email);
        emailOtp.setCode(code);
        emailOtp.setExpirationDate(LocalDateTime.now().plusMinutes(5));

        emailOtp_repositorie.save(emailOtp);
    }

    @Override
    public boolean verifyOtp(String email, String code) {
        Optional<EmailOtp> optionalOtp = emailOtp_repositorie.findByEmail(email);

        if (optionalOtp.isEmpty()) {
            return false;
        }

        EmailOtp emailOtp = optionalOtp.get();

        if (emailOtp.getExpirationDate().isBefore(LocalDateTime.now())) {
            emailOtp_repositorie.delete(emailOtp);
            return false;
        }

        if (!emailOtp.getCode().equals(code)) {
            return false;
        }

        emailOtp_repositorie.delete(emailOtp);
        return true;
    }

    @Override
    public void deleteOtp(String email) {
        emailOtp_repositorie.deleteByEmail(email);
    }
}
