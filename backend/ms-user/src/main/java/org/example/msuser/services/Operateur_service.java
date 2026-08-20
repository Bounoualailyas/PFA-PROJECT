package org.example.msuser.services;

import org.example.msuser.dto.Operateur;
import org.example.msuser.entities.User;

public interface Operateur_service {
    Operateur getOperateurProfile(String email);
    User updateOperateurProfile(String id, Operateur newOperateur);
}
