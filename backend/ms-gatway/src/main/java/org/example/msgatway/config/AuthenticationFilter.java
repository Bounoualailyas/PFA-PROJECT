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
public class AuthenticationFilter extends AbstractGatewayFilterFactory<AuthenticationFilter.Config> {

    @Autowired
    private JwtUtils jwtUtils;

    public AuthenticationFilter() {
        super(Config.class);
    }

    public static class Config {
        // Optionnel : extensible si besoin plus tard
    }

    @Override
    public GatewayFilter apply(Config config) {
        return (exchange, chain) -> {
            ServerHttpRequest request = exchange.getRequest();
            String path = request.getURI().getPath();

            // 1. Ne pas filtrer les requêtes OPTIONS (CORS Preflight)
            if (request.getMethod() == HttpMethod.OPTIONS) {
                return chain.filter(exchange);
            }

            // 2. Routes publiques d'authentification
            if (path.contains("/auth/")) {
                return chain.filter(exchange);
            }

            // 3. Vérification du header Authorization
            if (!request.getHeaders().containsKey(HttpHeaders.AUTHORIZATION)) {
                System.err.println("❌ Gateway Auth Error: Header Authorization absent sur " + path);
                return this.onError(exchange, HttpStatus.UNAUTHORIZED);
            }

            String authHeader = request.getHeaders().getFirst(HttpHeaders.AUTHORIZATION);

            if (authHeader == null || !authHeader.startsWith("Bearer ")) {
                System.err.println("❌ Gateway Auth Error: Header Bearer invalide ou nul");
                return this.onError(exchange, HttpStatus.UNAUTHORIZED);
            }

            String token = authHeader.substring(7);

            try {
                // 4. Validation du token JWT
                if (!jwtUtils.isTokenValid(token)) {
                    System.err.println("❌ Gateway Auth Error: Token invalide ou expiré");
                    return this.onError(exchange, HttpStatus.UNAUTHORIZED);
                }

                Claims claims = jwtUtils.getClaims(token);
                String userId = jwtUtils.extractUserId(token);

                System.out.println("✅ Gateway Auth Success: User ID=" + userId + ", Path=" + path);

                // 5. Transmission des en-têtes nettoyés vers les microservices
                ServerHttpRequest modifiedRequest = request.mutate()
                        .headers(headers -> {
                            headers.set("X-User-Id", userId != null ? userId : "");
                            headers.set("X-User-Email", claims.getSubject() != null ? claims.getSubject() : "");
                            headers.set("X-User-Role", claims.get("role", String.class) != null ? claims.get("role", String.class) : "");
                        })
                        .build();

                return chain.filter(exchange.mutate().request(modifiedRequest).build());

            } catch (Exception e) {
                System.err.println("❌ Gateway Auth Exception: " + e.getMessage());
                return this.onError(exchange, HttpStatus.UNAUTHORIZED);
            }
        };
    }

    private Mono<Void> onError(ServerWebExchange exchange, HttpStatus httpStatus) {
        exchange.getResponse().setStatusCode(httpStatus);
        return exchange.getResponse().setComplete();
    }
}