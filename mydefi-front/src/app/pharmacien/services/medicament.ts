
import { Injectable, signal, computed } from '@angular/core';

export interface Medicament {
  id: number;
  nom: string;
  dosage: string;
  quantite: number;
  seuil: number;
  max: number;
  expiration: Date;
}

@Injectable({
  providedIn: 'root'
})
export class MedicamentService {

  private liste = signal<Medicament[]>([
    {
      id: 1,
      nom: 'Doliprane',
      dosage: '1000 mg',
      quantite: 86,
      seuil: 30,
      max: 120,
      expiration: new Date('2027-12-20')
    },
    {
      id: 2,
      nom: 'Amoxicilline',
      dosage: '500 mg',
      quantite: 12,
      seuil: 25,
      max: 80,
      expiration: new Date('2027-08-15')
    },
    {
      id: 3,
      nom: 'Ventoline',
      dosage: '100 µg',
      quantite: 0,
      seuil: 10,
      max: 40,
      expiration: new Date('2027-10-10')
    },
    {
      id: 4,
      nom: 'Spasfon',
      dosage: '80 mg',
      quantite: 44,
      seuil: 20,
      max: 60,
      expiration: new Date('2027-12-30')
    },
    {
      id: 5,
      nom: 'Augmentin',
      dosage: '1 g',
      quantite: 18,
      seuil: 15,
      max: 50,
      expiration: new Date('2027-09-20')
    }
  ]);

  medicaments = this.liste.asReadonly();

  total = computed(() => this.liste().length);

  ajouter(m: Omit<Medicament, 'id'>): void {
    this.liste.update(liste => [
      ...liste,
      { ...m, id: Date.now() }
    ]);
  }

  modifier(m: Medicament): void {
    this.liste.update(liste =>
      liste.map(x => x.id === m.id ? { ...m } : x)
    );
  }

  supprimer(id: number): void {
    this.liste.update(liste =>
      liste.filter(m => m.id !== id)
    );
  }

  changerQuantite(id: number, delta: number): void {
    this.liste.update(liste =>
      liste.map(m =>
        m.id === id
          ? { ...m, quantite: Math.max(0, m.quantite + delta) }
          : m
      )
    );
  }
}
