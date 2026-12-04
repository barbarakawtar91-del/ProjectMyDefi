
import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

export type Role = 'PATIENT' | 'PHARMACIEN' | 'ADMIN';

export interface Utilisateur {
  id: number;
  nom: string;
  email: string;
  role: Role;
  telephone?: string;
  ville?: string;
  actif: boolean;
  pharmacieId?: number | null;
  nomPharmacie?: string | null;
}

@Injectable({
  providedIn: 'root'
})
export class UtilisateurService {

  private http = inject(HttpClient);

  private apiUrl = 'http://localhost:8080/api/utilisateurs';

  // Récupérer tous les utilisateurs
  getUtilisateurs(): Observable<Utilisateur[]> {
    return this.http.get<Utilisateur[]>(this.apiUrl);
  }

  // Activer ou désactiver un compte
  modifierStatut(id: number, actif: boolean): Observable<Utilisateur> {
    return this.http.put<Utilisateur>(
      `${this.apiUrl}/${id}/statut`,
      { actif }
    );
  }
}
