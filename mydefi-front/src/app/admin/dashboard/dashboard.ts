import { DatePipe } from '@angular/common';
import { Component, computed, signal } from '@angular/core';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-admin-dashboard',
  imports: [RouterLink, DatePipe],
  templateUrl: './dashboard.html',
  styleUrl: './dashboard.css',
})
export class Dashboard {
  // TODO: remplacer par les vrais chiffres de l'API
  enAttente = signal(3);
  pharmacies = signal(42);
  utilisateurs = signal(318);
  medicaments = signal(1260);
  miseAJour = signal(new Date());

  // TODO: tendance = variation par rapport au mois dernier (à calculer côté backend)
  cartes = computed(() => [
    { titre: 'Pharmacies inscrites', valeur: this.pharmacies(), texte: 'Pharmacies du réseau MyDefi', lien: '/admin/pharmacies', icone: 'building', tendance: 4 },
    { titre: 'Utilisateurs', valeur: this.utilisateurs(), texte: 'Patients, pharmaciens et admins', lien: '/admin/utilisateurs', icone: 'users', tendance: 12 },
    { titre: 'Médicaments', valeur: this.medicaments(), texte: 'Références du catalogue', lien: '/admin/medicaments', icone: 'pill', tendance: 2 },
  ]);

  // TODO: données de test pour le graphique
  inscriptions = [
    { mois: 'Juin', valeur: 14 },
    { mois: 'Juil.', valeur: 18 },
    { mois: 'Août', valeur: 11 },
    { mois: 'Sept.', valeur: 22 },
    { mois: 'Oct.', valeur: 27 },
    { mois: 'Nov.', valeur: 19 },
  ];
  maxInscriptions = Math.max(...this.inscriptions.map(i => i.valeur));

  // TODO: remplacer par les vrais logs de l'API
  activites = [
    { texte: 'Pharmacie Al Amal a demandé son inscription', quand: "Aujourd'hui, 09:42", type: 'attente' },
    { texte: 'Pharmacie Atlas a été validée', quand: 'Hier, 17:10', type: 'ok' },
    { texte: '12 nouveaux patients inscrits', quand: 'Hier, 12:30', type: 'info' },
    { texte: 'Médicament « Ventoline » ajouté au catalogue', quand: 'Lundi, 10:05', type: 'info' },
    { texte: 'Compte utilisateur désactivé', quand: 'Lundi, 08:50', type: 'refus' },
  ];

  actualiser() {
    // TODO: recharger les chiffres depuis l'API
    this.miseAJour.set(new Date());
  }
}