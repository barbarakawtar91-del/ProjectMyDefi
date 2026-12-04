
package com.mydefi.mydefi_backend.repository;

import com.mydefi.mydefi_backend.model.Utilisateur;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;


public interface UtilisateurRepository
        extends JpaRepository<Utilisateur, Long> {

    // Rechercher un utilisateur par email
    Optional<Utilisateur> findByEmail(String email);

    // Vérifier si un email existe déjà
    boolean existsByEmail(String email);
}
