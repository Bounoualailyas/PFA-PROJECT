package org.example.msuser.controllers;

import org.example.msuser.dto.*;
import org.example.msuser.entities.User;
import org.example.msuser.services.User_service_implement;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/users")
public class User_controller {
    private final User_service_implement user_service;

    public User_controller(User_service_implement user_service) {
        this.user_service = user_service;
    }

    @GetMapping("/exists")
    public boolean existsByEmail(@RequestParam String email) {
        return user_service.existsByEmail(email);
    }

    @PostMapping("/save")
    public User saved(@RequestBody RegisterRequest user) {
        return user_service.saved(user);
    }

    @GetMapping("/{id}")
    public User getUserById(@PathVariable String id) {
        return user_service.getUserById(id);
    }

    @GetMapping("/email")
    public User getUserByEmail(@RequestParam String email) {
        return user_service.getUserByEmail(email);
    }

    @GetMapping("/login-info")
    public LoginResponse getUserForLogin(@RequestParam String email) {
        return user_service.getUserForLogin(email);
    }

    @GetMapping("/reset-info")
    public UserResetPasswordInfo getUserForResetPassword(@RequestParam String email){
        return user_service.getUserForResetPassword(email);
    }

    @PutMapping("/update-password")
    public void updatePassword(@RequestParam String email, @RequestParam String newPassword) {
        user_service.updatePassword(email, newPassword);
    }

    @GetMapping("/get-role")
    public String getRoleByEmail(@RequestParam String email){
        return user_service.getRoleByEmail(email);
    }

}

