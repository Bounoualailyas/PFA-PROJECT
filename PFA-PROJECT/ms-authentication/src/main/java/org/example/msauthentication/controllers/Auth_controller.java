package org.example.msauthentication.controllers;

import jakarta.validation.Valid;
import org.example.msauthentication.dto.request.LoginRequest;
import org.example.msauthentication.dto.request.RegisterRequest;
import org.example.msauthentication.dto.request.StartRegistrationRequest;
import org.example.msauthentication.dto.request.VerifyOtpRequest;
import org.example.msauthentication.dto.response.LoginResponse;
import org.example.msauthentication.dto.response.MessageResponse;
import org.example.msauthentication.services.Auth_service_implement;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/auth")
@CrossOrigin(origins = "http://localhost:5173", allowCredentials = "true") // Remplace 3000 par le port de ton Front (React, Angular, etc.)
public class Auth_controller {

    private final Auth_service_implement authService;

    public Auth_controller(Auth_service_implement authService) {
        this.authService = authService;
    }

    @PostMapping("/start_register")
    public ResponseEntity<MessageResponse> startRegistration(@RequestBody @Valid StartRegistrationRequest request) {
        return authService.startRegistration(request);
    }

    @PostMapping("/confirm_register")
    public ResponseEntity<MessageResponse> confirmRegistration(@RequestParam String code, @RequestBody RegisterRequest request) {
        return ResponseEntity.ok(authService.confirmRegistration(code, request));
    }

    @PostMapping("/start_login")
    public ResponseEntity<MessageResponse> startLogin(@RequestBody @Valid LoginRequest request) {
        return ResponseEntity.ok(authService.startLogin(request));
    }

    @PostMapping("/confirm_login")
    public ResponseEntity<LoginResponse> confirmLogin(@RequestBody @Valid VerifyOtpRequest request) {
        return ResponseEntity.ok(authService.confirmLogin(request));
    }

    @PostMapping("/forgot-password/start")
    public ResponseEntity<MessageResponse> startForgotPassword(
            @RequestParam String email,
            @RequestBody Map<String, String> body) {

        String faceDescriptor = body.get("faceDescriptor");
        return ResponseEntity.ok(authService.startForgotPassword(email, faceDescriptor));
    }

    @PostMapping("/forgot-password/reset")
    public ResponseEntity<MessageResponse> resetPassword(
            @RequestParam String email,
            @RequestParam String code,
            @RequestParam String newPassword) {
        return ResponseEntity.ok(authService.resetPassword(email, code, newPassword));
    }
}

