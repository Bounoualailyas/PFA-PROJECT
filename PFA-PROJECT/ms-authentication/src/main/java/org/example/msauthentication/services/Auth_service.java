package org.example.msauthentication.services;

import org.example.msauthentication.dto.request.LoginRequest;
import org.example.msauthentication.dto.request.StartRegistrationRequest;
import org.example.msauthentication.dto.response.LoginResponse;
import org.example.msauthentication.dto.request.RegisterRequest;
import org.example.msauthentication.dto.request.VerifyOtpRequest;
import org.example.msauthentication.dto.response.MessageResponse;
import org.springframework.http.ResponseEntity;

public interface Auth_service {

    ResponseEntity<MessageResponse> startRegistration(StartRegistrationRequest request);
    MessageResponse confirmRegistration(String code, RegisterRequest request);
    MessageResponse startLogin(LoginRequest request);
    LoginResponse confirmLogin(VerifyOtpRequest request);
    MessageResponse resetPassword(String email, String code, String newPassword);
    MessageResponse startForgotPassword(String email, String faceDescriptor);
    boolean matchFaceDescriptors(String descriptor1Json, String descriptor2Json);
}
