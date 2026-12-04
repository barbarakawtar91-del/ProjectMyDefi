package com.mydefi.mydefi_backend.model;

import jakarta.persistence.*;
import lombok.*;

@Entity
@Table(name = "utilisateurs")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class Utilisateur {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private String nom;

    @Column(unique = true, nullable = false)
    private String email;

    @Column(nullable = false)
    private String motDePasse;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private Role role;

    // Informations du profil
    private String telephone;

    private String ville;

    // État du compte administrateur
    private Boolean actif = true;

    // Relation avec la pharmacie du pharmacien
    @OneToOne
    @JoinColumn(name = "pharmacie_id", unique = true)
    private Pharmacie pharmacie;
}