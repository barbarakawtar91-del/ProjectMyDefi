import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';

export interface PharmacieResultat {
  id: number;
  nom: string;
  adresse: string;
  telephone: string;
  latitude: number;
  longitude: number;
  statut: 'DISPONIBLE' | 'FAIBLE' | 'INDISPONIBLE' | 'NON_CONFIRME';
  updatedAt: string;
  distanceKm: number;
}

export interface Medicament {
  id: number;
  nom: string;
  dosage: string;
  forme: string;
  laboratoire: string;
}

@Injectable({ providedIn: 'root' })
export class PharmacieService {
  private api = 'http://localhost:8080/api';

  constructor(private http: HttpClient) {}

  rechercher(medicament: string, lat: number, lng: number): Observable<PharmacieResultat[]> {
    const params = new HttpParams()
      .set('medicament', medicament)
      .set('lat', lat)
      .set('lng', lng);
    return this.http.get<PharmacieResultat[]>(`${this.api}/pharmacies`, { params });
  }

  suggestions(q: string): Observable<Medicament[]> {
    const params = new HttpParams().set('q', q);
    return this.http.get<Medicament[]>(`${this.api}/medicaments`, { params });
  }
}