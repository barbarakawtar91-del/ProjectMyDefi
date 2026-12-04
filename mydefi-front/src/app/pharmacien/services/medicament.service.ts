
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

const dans = (jours: number): Date => {
  const date = new Date();
  date.setDate(date.getDate() + jours);
  return date;
};

@Injectable({
  providedIn: 'root'
})
export class MedicamentService {

  private liste = signal<Medicament[]>([
    { id: 1, nom: 'Doliprane', dosage: '1000 mg', quantite: 86, seuil: 30, max: 120, expiration: dans(400) },
    { id: 2, nom: 'Amoxicilline', dosage: '500 mg', quantite: 12, seuil: 25, max: 80, expiration: dans(210) },
    { id: 3, nom: 'Ventoline', dosage: '100 µg', quantite: 0, seuil: 10, max: 40, expiration: dans(300) },
    { id: 4, nom: 'Spasfon', dosage: '80 mg', quantite: 44, seuil: 20, max: 60, expiration: dans(35) },
    { id: 5, nom: 'Augmentin', dosage: '1 g', quantite: 18, seuil: 15, max: 50, expiration: dans(52) }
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
