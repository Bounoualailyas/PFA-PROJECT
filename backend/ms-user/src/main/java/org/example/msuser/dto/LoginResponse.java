package org.example.msuser.dto;

import lombok.Data;

@Data
public class LoginResponse {
    private String id;
    private String email;
    private String password;
    private String role;
}
