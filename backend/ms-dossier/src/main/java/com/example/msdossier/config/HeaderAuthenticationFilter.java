package com.example.msdossier.config;

import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.GrantedAuthority;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Component;
import org.springframework.web.filter.OncePerRequestFilter;

import java.io.IOException;
import java.util.List;

@Component
public class HeaderAuthenticationFilter extends OncePerRequestFilter {

    @Override
    protected void doFilterInternal(HttpServletRequest request,
                                    HttpServletResponse response,
                                    FilterChain filterChain) throws ServletException, IOException {

        String userEmail = request.getHeader("X-User-Email");
        String userRole = request.getHeader("X-User-Role"); // Ex: "ADMIN" ou "ROLE_ADMIN"

        if (userEmail != null && userRole != null && SecurityContextHolder.getContext().getAuthentication() == null) {

            // Formatage du rôle : Spring Security a besoin du préfixe "ROLE_"
            if (!userRole.startsWith("ROLE_")) {
                userRole = "ROLE_" + userRole;
            }

            // Création de l'autorité Spring Security
            List<GrantedAuthority> authorities = List.of(new SimpleGrantedAuthority(userRole));

            // Authentification réussie pour Spring Security
            UsernamePasswordAuthenticationToken authentication =
                    new UsernamePasswordAuthenticationToken(userEmail, null, authorities);

            SecurityContextHolder.getContext().setAuthentication(authentication);
        }

        filterChain.doFilter(request, response);
    }
}
