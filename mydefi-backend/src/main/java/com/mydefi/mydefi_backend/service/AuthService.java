
package com.mydefi.mydefi_backend.service;

import com.mydefi.mydefi_backend.dto.InscriptionRequest;
import com.mydefi.mydefi_backend.dto.LoginRequest;
import com.mydefi.mydefi_backend.dto.UtilisateurResponse;

import com.mydefi.mydefi_backend.model.Role;
import com.mydefi.mydefi_backend.model.Utilisateur;
import com.mydefi.mydefi_backend.model.Pharmacie;

import com.mydefi.mydefi_backend.repository.UtilisateurRepository;
import com.mydefi.mydefi_backend.repository.PharmacieRepository;

import org.springframework.http.HttpStatus;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

@Service
public class AuthService {

    private final UtilisateurRepository utilisateurRepository;
    private final PharmacieRepository pharmacieRepository;
    private final PasswordEncoder passwordEncoder;

    public AuthService(
            UtilisateurRepository utilisateurRepository,
            PharmacieRepository pharmacieRepository,
            PasswordEncoder passwordEncoder) {

        this.utilisateurRepository = utilisateurRepository;
        this.pharmacieRepository = pharmacieRepository;
        this.passwordEncoder = passwordEncoder;
    }

    // INSCRIPTION
    @Transactional
    public UtilisateurResponse inscrire(InscriptionRequest request) {

        if (request.getEmail() == null ||
            request.getEmail().isBlank()) {

            throw new ResponseStatusException(
                HttpStatus.BAD_REQUEST,
                "L'email est obligatoire."
            );
        }

        if (request.getNom() == null ||
            request.getNom().isBlank() ||
            request.getMotDePasse() == null ||
            request.getMotDePasse().isBlank()) {

            throw new ResponseStatusException(
                HttpStatus.BAD_REQUEST,
                "Le nom et le mot de passe sont obligatoires."
            );
        }

        String email = request.getEmail().trim().toLowerCase();

        if (utilisateurRepository.existsByEmail(email)) {
            throw new ResponseStatusException(
                HttpStatus.CONFLICT,
                "Cet email est déjà utilisé."
            );
        }

        Role role = request.getRole();

        if (role == null || role == Role.ADMIN) {
            throw new ResponseStatusException(
                HttpStatus.BAD_REQUEST,
                "Rôle invalide."
            );
        }

        Utilisateur utilisateur = new Utilisateur();

        utilisateur.setNom(request.getNom().trim());
        utilisateur.setEmail(email);
        utilisateur.setMotDePasse(
            passwordEncoder.encode(request.getMotDePasse())
        );
        utilisateur.setRole(role);
        // Nouveau compte actif par défaut
        utilisateur.setActif(true);
 
        // SI LE COMPTE EST PHARMACIEN
        if (role == Role.PHARMACIEN) {

            if (request.getNomPharmacie() == null ||
                request.getNomPharmacie().isBlank() ||
                request.getAdresse() == null ||
                request.getAdresse().isBlank() ||
                request.getTelephone() == null ||
                request.getTelephone().isBlank()) {

                throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Les informations de la pharmacie sont obligatoires."
                );
            }

            // Création de la pharmacie
            Pharmacie pharmacie = new Pharmacie();

            pharmacie.setNom(request.getNomPharmacie().trim());
            pharmacie.setAdresse(request.getAdresse().trim());
            pharmacie.setTelephone(request.getTelephone().trim());
            pharmacie.setLatitude(request.getLatitude());
            pharmacie.setLongitude(request.getLongitude());

            Pharmacie pharmacieSauvegardee =
                pharmacieRepository.save(pharmacie);

            // Liaison avec le compte pharmacien
            utilisateur.setPharmacie(pharmacieSauvegardee);
        }

        // Sauvegarde du compte utilisateur
        Utilisateur saved = utilisateurRepository.save(utilisateur);

        return convertirEnResponse(saved);
    }

    // CONNEXION
    public UtilisateurResponse connecter(LoginRequest request) {

        if (request.getEmail() == null ||
            request.getMotDePasse() == null) {

            throw new ResponseStatusException(
                HttpStatus.BAD_REQUEST,
                "Email et mot de passe obligatoires."
            );
        }

        String email = request.getEmail().trim().toLowerCase();

        Utilisateur utilisateur = utilisateurRepository
            .findByEmail(email)
            .orElseThrow(() -> new ResponseStatusException(
                HttpStatus.UNAUTHORIZED,
                "Email ou mot de passe incorrect."
            ));

        if (!passwordEncoder.matches(
                request.getMotDePasse(),
                utilisateur.getMotDePasse())) {

            throw new ResponseStatusException(
                HttpStatus.UNAUTHORIZED,
                "Email ou mot de passe incorrect."
            );
        }
        // Vérification du statut du compte
    if (!Boolean.TRUE.equals(utilisateur.getActif())) {
    throw new ResponseStatusException(
        HttpStatus.FORBIDDEN,
        "Votre compte est désactivé. Contactez l'administrateur."
    );
}
        return convertirEnResponse(utilisateur);
    }

    // CONVERSION ENTITY VERS DTO
   
private UtilisateurResponse convertirEnResponse(
        Utilisateur utilisateur) {

    Pharmacie pharmacie = utilisateur.getPharmacie();

   return new UtilisateurResponse(
    utilisateur.getId(),
    utilisateur.getNom(),
    utilisateur.getEmail(),
    utilisateur.getRole(),

    pharmacie != null ? pharmacie.getId() : null,
    pharmacie != null ? pharmacie.getNom() : null,
    pharmacie != null ? pharmacie.getAdresse() : null,
    pharmacie != null ? pharmacie.getTelephone() : null,

    utilisateur.getTelephone(),
    utilisateur.getVille()
);
}
}
