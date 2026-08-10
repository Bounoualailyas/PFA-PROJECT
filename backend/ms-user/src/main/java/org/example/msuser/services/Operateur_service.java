package org.example.msuser.services;

import org.example.msuser.dto.Operateur;

public interface Operateur_service {
    Operateur getOperateurProfile(Long id);
    Operateur updateOperateurProfile(Long id, Operateur newOperateur);
}
