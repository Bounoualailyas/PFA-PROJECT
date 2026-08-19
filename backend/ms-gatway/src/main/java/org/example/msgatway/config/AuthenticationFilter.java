package org.example.msgatway.config;

import io.jsonwebtoken.Claims;
import org.springframework.cloud.gateway.filter.GatewayFilter;
import org.springframework.cloud.gateway.filter.factory.AbstractGatewayFilterFactory;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpMethod;
import org.springframework.http.HttpStatus;
import org.springframework.http.server.reactive.ServerHttpRequest;
import org.springframework.stereotype.Component;
import org.springframework.web.server.ServerWebExchange;
import reactor.core.publisher.Mono;

@Component
public class AuthenticationFilter
        extends AbstractGatewayFilterFactory<AuthenticationFilter.Config> {

    private final JwtUtils jwtUtils;

    public AuthenticationFilter(JwtUtils jwtUtils) {
        super(Config.class);
        this.jwtUtils = jwtUtils;
    }

    public static class Config {
    }

    @Override
    public GatewayFilter apply(Config config) {

        return (exchange, chain) -> {

            ServerHttpRequest request = exchange.getRequest();

            String path = request.getURI().getPath();

            // =========================================
            // 1. CORS PRE-FLIGHT
            // =========================================

            if (request.getMethod() == HttpMethod.OPTIONS) {
                return chain.filter(exchange);
            }

            // =========================================
            // 2. ROUTES PUBLIQUES
            // =========================================

            if (path.startsWith("/auth/")) {

                System.out.println(
                        "🌐 Route publique : " + path
                );

                return chain.filter(exchange);
            }

            // =========================================
            // 3. RÉCUPÉRATION DU TOKEN
            // =========================================

            String authHeader = request.getHeaders()
                    .getFirst(HttpHeaders.AUTHORIZATION);

            if (authHeader == null || authHeader.isBlank()) {

                System.err.println(
                        "❌ Authorization absent : " + path
                );

                return onError(
                        exchange,
                        HttpStatus.UNAUTHORIZED
                );
            }

            if (!authHeader.startsWith("Bearer ")) {

                System.err.println(
                        "❌ Authorization invalide"
                );

                return onError(
                        exchange,
                        HttpStatus.UNAUTHORIZED
                );
            }

            String token = authHeader.substring(7);

            // =========================================
            // 4. VALIDATION JWT
            // =========================================

            try {

                if (!jwtUtils.isTokenValid(token)) {

                    System.err.println(
                            "❌ Token JWT invalide ou expiré"
                    );

                    return onError(
                            exchange,
                            HttpStatus.UNAUTHORIZED
                    );
                }

                Claims claims = jwtUtils.getClaims(token);

                String userId =
                        jwtUtils.extractUserId(token);

                String email =
                        claims.getSubject();

                String role =
                        claims.get("role", String.class);

                System.out.println("================================");
                System.out.println("✅ JWT VALIDE");
                System.out.println("User ID : " + userId);
                System.out.println("Email   : " + email);
                System.out.println("Role    : " + role);
                System.out.println("Path    : " + path);
                System.out.println("================================");

                // =========================================
                // 5. AJOUT DES INFORMATIONS UTILISATEUR
                // =========================================

                ServerHttpRequest modifiedRequest =
                        request.mutate()
                                .headers(headers -> {

                                    headers.set(
                                            "X-User-Id",
                                            userId != null
                                                    ? userId
                                                    : ""
                                    );

                                    headers.set(
                                            "X-User-Email",
                                            email != null
                                                    ? email
                                                    : ""
                                    );

                                    headers.set(
                                            "X-User-Role",
                                            role != null
                                                    ? role
                                                    : ""
                                    );
                                })
                                .build();

                ServerWebExchange modifiedExchange =
                        exchange.mutate()
                                .request(modifiedRequest)
                                .build();

                return chain.filter(modifiedExchange);

            } catch (Exception e) {

                System.err.println(
                        "❌ Erreur JWT : " + e.getMessage()
                );

                return onError(
                        exchange,
                        HttpStatus.UNAUTHORIZED
                );
            }
        };
    }

    private Mono<Void> onError(
            ServerWebExchange exchange,
            HttpStatus status) {

        exchange.getResponse()
                .setStatusCode(status);

        return exchange.getResponse()
                .setComplete();
    }
}