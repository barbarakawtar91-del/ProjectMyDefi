import { Component, computed, inject } from '@angular/core';
import { Router, RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-pharmacien-layout',
  imports: [RouterOutlet, RouterLink, RouterLinkActive],
  templateUrl: './layout.html',
  styleUrl: './layout.css',
})
export class PharmacienLayout {
  private auth = inject(AuthService);
  private router = inject(Router);

  menu = [
    { chemin: '/pharmacien/dashboard', libelle: 'Tableau de bord', icone: 'home' },
    { chemin: '/pharmacien/stock', libelle: 'Stock', icone: 'box' },
    { chemin: '/pharmacien/medicaments', libelle: 'Médicaments', icone: 'pill' },
    { chemin: '/pharmacien/profil', libelle: 'Ma pharmacie', icone: 'building' },
  ];

  // Valeur de secours si personne n'est connecté
  nom = computed(() => this.auth.utilisateur()?.nom ?? 'Pharmacie Al Amal');
  initiale = computed(() => this.nom().charAt(0).toUpperCase());

  deconnecter() {
    this.auth.deconnecter();
    this.router.navigateByUrl('/login');
  }
}