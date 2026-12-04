
package com.mydefi.mydefi_backend.dto;

import com.mydefi.mydefi_backend.model.Role;

public class InscriptionRequest {

    private String nom;
    private String email;
    private String motDePasse;
    private Role role;

    private String nomPharmacie;
    private String adresse;
    private String telephone;
    private double latitude;
    private double longitude;

    public InscriptionRequest() {
    }

    public String getNom() { return nom; }
    public void setNom(String nom) { this.nom = nom; }

    public String getEmail() { return email; }
    public void setEmail(String email) { this.email = email; }

    public String getMotDePasse() { return motDePasse; }
    public void setMotDePasse(String motDePasse) {
        this.motDePasse = motDePasse;
    }

    public Role getRole() { return role; }
    public void setRole(Role role) { this.role = role; }

    public String getNomPharmacie() { return nomPharmacie; }
    public void setNomPharmacie(String nomPharmacie) {
        this.nomPharmacie = nomPharmacie;
    }

    public String getAdresse() { return adresse; }
    public void setAdresse(String adresse) { this.adresse = adresse; }

    public String getTelephone() { return telephone; }
    public void setTelephone(String telephone) {
        this.telephone = telephone;
    }

    public double getLatitude() { return latitude; }
    public void setLatitude(double latitude) {
        this.latitude = latitude;
    }

    public double getLongitude() { return longitude; }
    public void setLongitude(double longitude) {
        this.longitude = longitude;
    }
}
