
package com.mydefi.mydefi_backend.controller;

import com.mydefi.mydefi_backend.dto.*;
import com.mydefi.mydefi_backend.service.AuthService;

import jakarta.validation.Valid;

import lombok.RequiredArgsConstructor;

import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/auth")
@RequiredArgsConstructor
@CrossOrigin(origins = "http://localhost:4200")
public class AuthController {

    private final AuthService authService;

    @PostMapping("/register")
    @ResponseStatus(HttpStatus.CREATED)
    public UtilisateurResponse inscrire(
        @Valid @RequestBody InscriptionRequest request
    ) {
        return authService.inscrire(request);
    }

    @PostMapping("/login")
    public UtilisateurResponse connecter(
        @Valid @RequestBody LoginRequest request
    ) {
        return authService.connecter(request);
    }
}
