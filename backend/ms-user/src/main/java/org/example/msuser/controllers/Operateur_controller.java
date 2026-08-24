package org.example.msuser.controllers;

import org.example.msuser.dto.Operateur;
import org.example.msuser.services.Operateur_service_implement;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/Operateur")
public class Operateur_controller {

    Operateur_service_implement  operateur_service_implement;

    @Autowired
    public Operateur_controller(Operateur_service_implement operateur_service_implement) {
        this.operateur_service_implement = operateur_service_implement;
    }

    @GetMapping("/Profil/{email}")
    @PreAuthorize("hasRole('OPERATEUR')")
    public ResponseEntity<Operateur> getOperateurProfile(@PathVariable String email) {
        Operateur operateur = operateur_service_implement.getOperateurProfile(email);
        return ResponseEntity.ok(operateur);
    }

    @PutMapping("/ModifierProfil/{email}")
    @PreAuthorize("hasRole('OPERATEUR')")
    public ResponseEntity<Operateur> updateOperateurProfile(@PathVariable String email, @RequestBody Operateur operateur) {
        operateur_service_implement.updateOperateurProfile(email,operateur);
        return ResponseEntity.ok().build();
    }

}
