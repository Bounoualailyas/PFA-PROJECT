package org.example.msauthentication.config;

import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.annotation.web.configuration.EnableWebSecurity;
import org.springframework.security.web.SecurityFilterChain;

@Configuration
@EnableWebSecurity
public class SecurityConfig {

    @Bean
    public SecurityFilterChain securityFilterChain(HttpSecurity http) throws Exception {
        http
                .csrf(csrf -> csrf.disable()) // Désactive CSRF pour Postman / API REST
                .authorizeHttpRequests(auth -> auth
                        .requestMatchers("/auth-operateur/**","/auth-agent/**","/auth-superviseur/**").permitAll() // Autorise tout sous /auth/
                        .anyRequest().authenticated()
                );

        return http.build();
    }
}
