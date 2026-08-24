package org.example.msuser.services;

import org.example.msuser.dto.*;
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

    User saveAgent(RegisterRequestAgent request);

    User saveSuperviseur(RegisterRequestSuperviseur request);

    LoginResponse getUserForLogin(@RequestParam String email);

    void updatePassword(String email, String newPassword);

    UserResetPasswordInfo getUserForResetPassword(String email);

    String getRoleByEmail(String email);
}
