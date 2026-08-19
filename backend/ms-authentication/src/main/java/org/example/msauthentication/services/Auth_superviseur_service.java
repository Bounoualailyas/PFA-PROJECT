package org.example.msauthentication.services;

import org.example.msauthentication.dto.request.LoginRequest;
import org.example.msauthentication.dto.request.VerifyOtpRequest;
import org.example.msauthentication.dto.response.LoginResponse;
import org.example.msauthentication.dto.response.MessageResponse;

public interface Auth_superviseur_service {

    MessageResponse startLogin(LoginRequest request);
    LoginResponse confirmLogin(VerifyOtpRequest request);
}
