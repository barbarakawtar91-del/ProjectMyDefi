package com.mydefi.mydefi_backend.dto;

import com.mydefi.mydefi_backend.model.Role;

public record UtilisateurResponse(
    Long id,
    String nom,
    String email,
    Role role,
    Long pharmacieId,
    String nomPharmacie,
    String adresse,
    String telephone,
    String telephoneUtilisateur,
    String ville
) {}