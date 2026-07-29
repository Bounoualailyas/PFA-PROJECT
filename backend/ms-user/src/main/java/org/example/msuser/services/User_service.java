package org.example.msuser.services;

import org.example.msuser.dto.LoginResponse;
import org.example.msuser.dto.RegisterRequest;
import org.example.msuser.dto.UserResetPasswordInfo;
import org.example.msuser.entities.User;
import org.springframework.web.bind.annotation.RequestParam;

import java.util.List;

public interface User_service {

    User getUserById(String id);

    User getUserByEmail(String email);

    List<User> getAllUsers();

    void deleteUser(String id);

    boolean existsByEmail(String email);

    User saved(RegisterRequest user);

    LoginResponse getUserForLogin(@RequestParam String email);

    void updatePassword(String email, String newPassword);

    UserResetPasswordInfo getUserForResetPassword(String email);
}
