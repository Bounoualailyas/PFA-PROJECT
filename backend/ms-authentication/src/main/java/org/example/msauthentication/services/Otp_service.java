package org.example.msauthentication.services;

public interface Otp_service {
    String generateOtp();

    void saveOtp(String email, String code);

    boolean verifyOtp(String email, String code);

    void deleteOtp(String email);
}
