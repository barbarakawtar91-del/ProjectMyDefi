
import { Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { DecimalPipe } from '@angular/common';
import { Subject, of } from 'rxjs';
import {
  debounceTime,
  distinctUntilChanged,
  switchMap,
  catchError
} from 'rxjs/operators';

import {
  PharmacieService,
  PharmacieResultat,
  Medicament
} from '../services/pharmacie.service';

import { AuthService } from '../services/auth.service';
import { PatientSidebar } from '../patient/sidebar/sidebar';

@Component({
  selector: 'app-recherche',
  imports: [FormsModule, DecimalPipe, PatientSidebar],
  templateUrl: './recherche.component.html',
  styleUrl: './recherche.component.css'
})
export class RechercheComponent {

  private auth = inject(AuthService);

  // NOM REEL DU PATIENT CONNECTE
  get nom(): string {
    return this.auth.utilisateur()?.nom?.trim() || 'Patient';
  }

  // INITIALE AUTOMATIQUE EN MAJUSCULE
  get initiale(): string {
    return this.nom.charAt(0).toUpperCase();
  }

  // VARIABLES DE RECHERCHE
  medicament = '';

  terme = signal('');
  resultats = signal<PharmacieResultat[]>([]);
  suggestions = signal<Medicament[]>([]);
  chargement = signal(false);
  message = signal('');
  erreur = signal(false);
  aRecherche = signal(false);

  private saisie$ = new Subject<string>();

  // POSITION PAR DEFAUT : CENTRE DE FES
  private positionParDefaut = {
    lat: 34.0331,
    lng: -5.0003
  };

  constructor(private service: PharmacieService) {

    // SUGGESTIONS AUTOMATIQUES
    this.saisie$.pipe(
      debounceTime(250),
      distinctUntilChanged(),

      switchMap(q =>
        q.trim().length < 2
          ? of([] as Medicament[])
          : this.service.suggestions(q.trim()).pipe(
              catchError(() => of([] as Medicament[]))
            )
      )

    ).subscribe(liste => {
      this.suggestions.set(liste);
    });
  }

  // SAISIE DU MEDICAMENT
  onSaisie(texte: string): void {
    this.medicament = texte;
    this.saisie$.next(texte);
  }

  // SELECTION D'UNE SUGGESTION
  choisir(m: Medicament): void {
    this.medicament = m.nom;
    this.suggestions.set([]);
    this.rechercher();
  }

  // RECHERCHE DE MEDICAMENT
  rechercher(): void {

    if (!this.medicament.trim()) return;

    this.suggestions.set([]);
    this.terme.set(this.medicament.trim());
    this.chargement.set(true);
    this.message.set('');
    this.erreur.set(false);
    this.resultats.set([]);

    // GEOLOCALISATION
    navigator.geolocation.getCurrentPosition(

      pos => {
        this.lancer(
          pos.coords.latitude,
          pos.coords.longitude
        );
      },

      () => {
        this.message.set(
          'Position non autorisée : recherche autour du centre-ville.'
        );

        this.lancer(
          this.positionParDefaut.lat,
          this.positionParDefaut.lng
        );
      }

    );
  }

  // APPEL AU BACKEND
  private lancer(lat: number, lng: number): void {

    this.service.rechercher(
      this.medicament,
      lat,
      lng
    ).subscribe({

      next: data => {
        this.resultats.set(data);
        this.chargement.set(false);
        this.aRecherche.set(true);
      },

      error: () => {
        this.chargement.set(false);
        this.erreur.set(true);
        this.aRecherche.set(true);

        this.message.set(
          'Erreur : le serveur ne répond pas.'
        );
      }

    });
  }

  // FRAICHEUR DE L'INFORMATION
  ilYa(dateIso: string): string {

    const heures = Math.floor(
      (Date.now() - new Date(dateIso).getTime())
      / 3_600_000
    );

    return heures < 1
      ? "il y a moins d'1 h"
      : `il y a ${heures} h`;
  }

  // LIBELLE DU STATUT
  libelle(statut: PharmacieResultat['statut']): string {

    switch (statut) {

      case 'DISPONIBLE':
        return 'Disponible';

      case 'FAIBLE':
        return 'Stock faible';

      case 'INDISPONIBLE':
        return 'Indisponible';

      default:
        return 'Non confirmé';
    }
  }

  // CLASSE CSS DU STATUT
  classe(statut: PharmacieResultat['statut']): string {

    switch (statut) {

      case 'DISPONIBLE':
        return 'ok';

      case 'FAIBLE':
        return 'faible';

      case 'INDISPONIBLE':
        return 'rupture';

      default:
        return 'inconnu';
    }
  }

  // NUMEROTATION DES RESULTATS
  rang(i: number): string {
    return String(i + 1).padStart(2, '0');
  }

}
