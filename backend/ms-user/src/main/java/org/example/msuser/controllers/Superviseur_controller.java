package org.example.msuser.controllers;
import org.example.msuser.dto.Superviseur;
import org.example.msuser.services.Superviseur_service_implement;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/Superviseur")
public class Superviseur_controller {

    Superviseur_service_implement superviseur_service_implement;

    @Autowired
    public Superviseur_controller(Superviseur_service_implement superviseur_service_implement) {
        this.superviseur_service_implement = superviseur_service_implement;
    }

    @GetMapping("/Profil/{email}")
    public ResponseEntity<Superviseur> getSuperviseurProfile(@PathVariable String email) {
        Superviseur superviseur = superviseur_service_implement.getSuperviseurProfile(email);
        return ResponseEntity.ok(superviseur);
    }

}
