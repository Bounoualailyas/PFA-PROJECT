package org.example.msauthentication.controllers;

import jakarta.validation.Valid;
import org.example.msauthentication.dto.request.LoginRequest;
import org.example.msauthentication.dto.request.VerifyOtpRequest;
import org.example.msauthentication.dto.response.LoginResponse;
import org.example.msauthentication.dto.response.MessageResponse;
import org.example.msauthentication.services.Auth_service_implement;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/auth-superviseur")
public class Auth_superviseur_controller {
    private final Auth_service_implement authService;

    public Auth_superviseur_controller(Auth_service_implement authService) {
        this.authService = authService;
    }

    @PostMapping("/start_login")
    public ResponseEntity<MessageResponse> startLogin(@RequestBody @Valid LoginRequest request) {
        return ResponseEntity.ok(authService.startLogin(request));
    }

    @PostMapping("/confirm_login")
    public ResponseEntity<LoginResponse> confirmLogin(@RequestBody @Valid VerifyOtpRequest request) {
        return ResponseEntity.ok(authService.confirmLogin(request));
    }
}
