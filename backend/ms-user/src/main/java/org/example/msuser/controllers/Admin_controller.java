package org.example.msuser.controllers;

import org.example.msuser.dto.RegisterRequestAgent;
import org.example.msuser.dto.RegisterRequestSuperviseur;
import org.example.msuser.entities.User;
import org.example.msuser.services.User_service_implement;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/admin")
public class Admin_controller {

    private final User_service_implement user_service;

    public Admin_controller(User_service_implement user_service) {
        this.user_service = user_service;
    }

    @PostMapping("/save-superviseur")
    public User saveSuperviseur(
            @RequestBody RegisterRequestSuperviseur request) {

        return user_service.saveSuperviseur(request);
    }

    @PostMapping("/save-agent")
    public User saveAgent(
            @RequestBody RegisterRequestAgent request) {

        return user_service.saveAgent(request);
    }
}