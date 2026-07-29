package org.example.msuser.repositories;

import org.example.msuser.entities.User;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;

public interface User_repositorie extends JpaRepository<User, String> {
    User email(String email);
    Optional<User> findByEmail(String email);
    boolean existsByEmail(String email);
}