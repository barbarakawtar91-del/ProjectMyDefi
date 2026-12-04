
package com.mydefi.mydefi_backend.dto;

import com.mydefi.mydefi_backend.model.Role;

public record UtilisateurAdminResponse(
    Long id,
    String nom,
    String email,
    Role role,
    String telephone,
    String ville,
    Boolean actif,
    Long pharmacieId,
    String nomPharmacie
) {}
