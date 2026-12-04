
import { Injectable, inject, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, tap } from 'rxjs';

export type Role = 'PATIENT' | 'PHARMACIEN' | 'ADMIN';

export interface Utilisateur {
  id: number;
  nom: string;
  email: string;
  role: Role;
  telephone?: string;
  telephoneUtilisateur?: string;
  ville?: string;
  pharmacieId?: number | null;
  nomPharmacie?: string | null;
  adresse?: string | null;
}

export interface InscriptionRequest {
  nom: string;
  email: string;
  motDePasse: string;
  role: 'PATIENT' | 'PHARMACIEN';
  nomPharmacie: string;
  adresse: string;
  telephone: string;
  latitude: number;
  longitude: number;
}

const CLE = 'mydefi_utilisateur';

@Injectable({
  providedIn: 'root'
})
export class AuthService {

  private http = inject(HttpClient);

  private api = 'http://localhost:8080/api/auth';

  utilisateur = signal<Utilisateur | null>(this.lire());

  // INSCRIPTION
  inscrire(donnees: InscriptionRequest): Observable<Utilisateur> {
    return this.http.post<Utilisateur>(
      `${this.api}/register`,
      donnees
    );
  }

  // CONNEXION
  login(
    email: string,
    motDePasse: string
  ): Observable<Utilisateur> {

    return this.http.post<Utilisateur>(
      `${this.api}/login`,
      { email, motDePasse }
    ).pipe(
      tap(u => this.actualiserUtilisateur(u))
    );
  }

  // ACTUALISATION DE L'UTILISATEUR CONNECTE
  actualiserUtilisateur(utilisateur: Utilisateur): void {
    this.utilisateur.set(utilisateur);

    sessionStorage.setItem(
      CLE,
      JSON.stringify(utilisateur)
    );
  }

  // DECONNEXION
  deconnecter(): void {
    this.utilisateur.set(null);
    sessionStorage.removeItem(CLE);
  }

  // REDIRECTION SELON LE ROLE
  accueilDe(role: Role): string {
    return {
      PATIENT: '/patient/dashboard',
      PHARMACIEN: '/pharmacien/dashboard',
      ADMIN: '/admin/dashboard'
    }[role];
  }

  // RECUPERATION DE L'UTILISATEUR CONNECTE
  private lire(): Utilisateur | null {
    try {
      const brut = sessionStorage.getItem(CLE);
      return brut ? JSON.parse(brut) : null;
    } catch {
      return null;
    }
  }
}
