package org.example.msuser.dto;

import lombok.Data;

@Data
public class UserResetPasswordInfo {
    private String id;
    private String email;
    private String role;
    private String faceDescriptor;
}
