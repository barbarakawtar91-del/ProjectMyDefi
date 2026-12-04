
package com.mydefi.mydefi_backend.controller;

import com.mydefi.mydefi_backend.dto.UtilisateurAdminResponse;
import com.mydefi.mydefi_backend.model.Utilisateur;
import com.mydefi.mydefi_backend.model.Role;
import com.mydefi.mydefi_backend.repository.UtilisateurRepository;

import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;

@RestController
@RequestMapping("/api/utilisateurs")
@CrossOrigin(origins = "http://localhost:4200")
public class UtilisateurController {

    private final UtilisateurRepository utilisateurRepository;

    public UtilisateurController(
            UtilisateurRepository utilisateurRepository) {
        this.utilisateurRepository = utilisateurRepository;
    }

    // AFFICHER TOUS LES UTILISATEURS
    @GetMapping
    public List<UtilisateurAdminResponse> getUtilisateurs(
            @RequestParam(required = false) String recherche,
            @RequestParam(required = false) Role role) {

        return utilisateurRepository.findAll()
            .stream()
            .filter(u -> recherche == null ||
                recherche.isBlank() ||
                u.getNom().toLowerCase().contains(
                    recherche.toLowerCase()) ||
                u.getEmail().toLowerCase().contains(
                    recherche.toLowerCase()))
            .filter(u -> role == null || u.getRole() == role)
            .map(this::convertirEnResponse)
            .toList();
    }

    // AFFICHER UN UTILISATEUR PAR ID
    @GetMapping("/{id}")
    public UtilisateurAdminResponse getUtilisateur(
            @PathVariable Long id) {

        Utilisateur utilisateur = trouverUtilisateur(id);
        return convertirEnResponse(utilisateur);
    }

    // ACTIVER / DESACTIVER UN COMPTE
    @PutMapping("/{id}/statut")
    public UtilisateurAdminResponse modifierStatut(
            @PathVariable Long id,
            @RequestBody StatutRequest request) {

        Utilisateur utilisateur = trouverUtilisateur(id);

        if (request.actif() == null) {
            throw new ResponseStatusException(
                HttpStatus.BAD_REQUEST,
                "Le statut est obligatoire."
            );
        }

        utilisateur.setActif(request.actif());

        return convertirEnResponse(
            utilisateurRepository.save(utilisateur)
        );
    }

    private Utilisateur trouverUtilisateur(Long id) {
        return utilisateurRepository.findById(id)
            .orElseThrow(() -> new ResponseStatusException(
                HttpStatus.NOT_FOUND,
                "Utilisateur introuvable."
            ));
    }

    private UtilisateurAdminResponse convertirEnResponse(
            Utilisateur u) {

        return new UtilisateurAdminResponse(
            u.getId(),
            u.getNom(),
            u.getEmail(),
            u.getRole(),
            u.getTelephone(),
            u.getVille(),
            u.getActif(),
            u.getPharmacie() != null
                ? u.getPharmacie().getId() : null,
            u.getPharmacie() != null
                ? u.getPharmacie().getNom() : null
        );
    }

    public record StatutRequest(Boolean actif) {}
}
