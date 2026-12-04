package com.mydefi.mydefi_backend.config;

import com.mydefi.mydefi_backend.model.*;
import com.mydefi.mydefi_backend.repository.*;
import lombok.RequiredArgsConstructor;
import org.springframework.boot.CommandLineRunner;
import org.springframework.core.io.ClassPathResource;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

import java.io.BufferedReader;
import java.io.InputStreamReader;
import java.nio.charset.StandardCharsets;
import java.time.LocalDateTime;
import java.util.*;

@Component
@RequiredArgsConstructor
public class DataSeeder implements CommandLineRunner {

    private final PharmacieRepository pharmacieRepo;
    private final MedicamentRepository medicamentRepo;
    private final StockRepository stockRepo;
    private final UtilisateurRepository utilisateurRepo;
    private final PasswordEncoder encoder;

    @Override
    public void run(String... args) throws Exception {
        if (medicamentRepo.count() == 0) importerMedicaments();
        if (pharmacieRepo.count() == 0) creerPharmacies();
        if (stockRepo.count() == 0) genererStocks();
        if (utilisateurRepo.count() == 0) creerUtilisateurs();
    }

    // Lit src/main/resources/medicaments.csv et remplit la table medicament
    private void importerMedicaments() throws Exception {
        List<Medicament> liste = new ArrayList<>();
        Set<String> vus = new HashSet<>();   // évite les doublons nom + dosage

        try (BufferedReader br = new BufferedReader(new InputStreamReader(
                new ClassPathResource("medicaments.csv").getInputStream(), StandardCharsets.UTF_8))) {
            br.readLine();   // saute la ligne d'en-tête
            String ligne;
            while ((ligne = br.readLine()) != null) {
                if (ligne.isBlank()) continue;
                String[] c = ligne.split(";", -1);
                if (c.length < 4 || c[0].isBlank()) continue;
                String cle = (c[0].trim() + "|" + c[1].trim()).toLowerCase();
                if (!vus.add(cle)) continue;
                liste.add(new Medicament(null, c[0].trim(), c[1].trim(), c[2].trim(), c[3].trim()));
            }
        }
        medicamentRepo.saveAll(liste);
        System.out.println(">>> " + liste.size() + " médicaments importés");
    }

    // Crée une pharmacie avec des setters (ne dépend pas de l'ordre des champs)
    private Pharmacie pharmacie(String nom, String adresse, String telephone, double latitude, double longitude) {
        Pharmacie p = new Pharmacie();
        p.setNom(nom);
        p.setAdresse(adresse);
        p.setTelephone(telephone);
        p.setLatitude(latitude);
        p.setLongitude(longitude);
        return p;
    }

    private void creerPharmacies() {
        pharmacieRepo.saveAll(List.of(
                pharmacie("Pharmacie Centrale", "Av. Hassan II", "0535000001", 34.0331, -5.0003),
                pharmacie("Pharmacie Al Amal", "Rue Sebou", "0535000002", 34.0450, -4.9800),
                pharmacie("Pharmacie Atlas", "Bd Mohammed V", "0535000003", 34.0200, -5.0100),
                pharmacie("Pharmacie Ibn Sina", "Av. des FAR", "0535000004", 34.0380, -4.9950),
                pharmacie("Pharmacie Andalous", "Rue Ahmed Chawki", "0535000005", 34.0270, -5.0200)
        ));
    }

    // Chaque pharmacie a environ 70 % des médicaments, avec un statut aléatoire
    private void genererStocks() {
        Statut[] statuts = {Statut.DISPONIBLE, Statut.FAIBLE, Statut.INDISPONIBLE};
        Random random = new Random();
        List<Stock> stocks = new ArrayList<>();
        for (Pharmacie p : pharmacieRepo.findAll()) {
            for (Medicament m : medicamentRepo.findAll()) {
                if (random.nextInt(100) >= 70) continue;
                Stock s = new Stock();
                s.setPharmacie(p);
                s.setMedicament(m);
                s.setStatut(statuts[random.nextInt(statuts.length)]);
                s.setSource(Source.MANUEL);
                s.setUpdatedAt(LocalDateTime.now().minusHours(random.nextInt(30)));
                stocks.add(s);
            }
        }
        stockRepo.saveAll(stocks);
    }

    // Comptes de démonstration (mot de passe commun : Mydefi2026!). À supprimer avant la mise en ligne.
    private void creerUtilisateurs() {
        Pharmacie alAmal = pharmacieRepo.findAll().stream()
                .filter(p -> "Pharmacie Al Amal".equals(p.getNom()))
                .findFirst()
                .orElse(null);

        utilisateurRepo.saveAll(List.of(
                compte("Patient Démo", "patient@mydefi.ma", Role.PATIENT, null),
                compte("Pharmacien Démo", "pharmacien@mydefi.ma", Role.PHARMACIEN, alAmal),
                compte("Administrateur", "admin@mydefi.ma", Role.ADMIN, null)
        ));
    }

    private Utilisateur compte(String nom, String email, Role role, Pharmacie pharmacie) {
        Utilisateur u = new Utilisateur();
        u.setNom(nom);
        u.setEmail(email);
        u.setMotDePasse(encoder.encode("Mydefi2026!"));
        u.setRole(role);
        u.setPharmacie(pharmacie);
        return u;
    }
}