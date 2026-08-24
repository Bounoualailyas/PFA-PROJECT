package org.example.msuser.controllers;

import org.example.msuser.dto.Superviseur;
import org.example.msuser.services.Superviseur_service_implement;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/Superviseur")
public class Superviseur_controller {

    private final Superviseur_service_implement superviseurService;

    public Superviseur_controller(
            Superviseur_service_implement superviseurService) {
        this.superviseurService = superviseurService;
    }

    @GetMapping("/Profil/{email}")
    @PreAuthorize("hasRole('SUPERVISEUR')")
    public ResponseEntity<Superviseur> getSuperviseurProfile(
            @PathVariable("email") String email) {

        Superviseur superviseur =
                superviseurService.getSuperviseurProfile(email);

        return ResponseEntity.ok(superviseur);
    }
}