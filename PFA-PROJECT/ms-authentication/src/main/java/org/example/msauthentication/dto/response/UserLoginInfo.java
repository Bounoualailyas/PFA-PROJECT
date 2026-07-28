package org.example.msauthentication.dto.response;

import lombok.Data;

@Data
public class UserLoginInfo {
    private String id;
    private String email;
    private String password;
    private String role;
}