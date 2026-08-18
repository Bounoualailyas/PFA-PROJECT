package org.example.msgatway.config;

import io.jsonwebtoken.Claims;
import io.jsonwebtoken.Jwts;
import io.jsonwebtoken.security.Keys;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Component;

import javax.crypto.SecretKey;
import java.nio.charset.StandardCharsets;

@Component
public class JwtUtils {

    @Value("${jwt.secret}")
    private String secret;

    private SecretKey getSignKey() {

        return Keys.hmacShaKeyFor(
                secret.getBytes(StandardCharsets.UTF_8)
        );
    }

    public Claims getClaims(String token) {

        return Jwts.parser()
                .verifyWith(getSignKey())
                .build()
                .parseSignedClaims(token)
                .getPayload();
    }

    public boolean isTokenValid(String token) {

        try {

            Jwts.parser()
                    .verifyWith(getSignKey())
                    .build()
                    .parseSignedClaims(token);

            return true;

        } catch (Exception e) {

            System.err.println(
                    "❌ Erreur validation JWT : "
                            + e.getMessage()
            );

            return false;
        }
    }

    public String extractUserId(String token) {

        Claims claims = getClaims(token);

        Object userId = claims.get("userId");

        if (userId == null) {
            userId = claims.get("id");
        }

        return userId != null
                ? userId.toString()
                : claims.getSubject();
    }
}