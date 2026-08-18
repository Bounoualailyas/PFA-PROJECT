package org.example.msgatway.config;

import io.jsonwebtoken.Claims;
import org.springframework.beans.factory.annotation.Autowired;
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

    @Autowired
    private JwtUtils jwtUtils;

    public AuthenticationFilter() {
        super(Config.class);
    }

    public static class Config {
    }

    @Override
    public GatewayFilter apply(Config config) {

        return (exchange, chain) -> {

            ServerHttpRequest request = exchange.getRequest();
            String path = request.getURI().getPath();

            // =========================================
            // 1. CORS Preflight
            // =========================================

            if (request.getMethod() == HttpMethod.OPTIONS) {
                return chain.filter(exchange);
            }

            // =========================================
            // 2. Routes publiques
            // =========================================

            if (path.startsWith("/auth/")) {
                return chain.filter(exchange);
            }

            // =========================================
            // 3. Vérification Authorization
            // =========================================

            String authHeader =
                    request.getHeaders().getFirst(HttpHeaders.AUTHORIZATION);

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
            // 4. Validation JWT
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

                System.out.println(
                        "✅ JWT valide"
                );

                System.out.println(
                        "User ID : " + userId
                );

                System.out.println(
                        "Email : " + email
                );

                System.out.println(
                        "Role : " + role
                );

                // =========================================
                // 5. Ajouter les informations utilisateur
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

                return chain.filter(
                        exchange.mutate()
                                .request(modifiedRequest)
                                .build()
                );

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