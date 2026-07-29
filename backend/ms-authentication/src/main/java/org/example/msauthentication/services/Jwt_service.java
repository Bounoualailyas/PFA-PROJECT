package org.example.msauthentication.services;

public interface Jwt_service {
    String generateAccessToken(String email, String role);
    String generateRefreshToken(String email);
    boolean validateToken(String token);
    String extractEmail(String token);
    String extractRole(String token);
}
