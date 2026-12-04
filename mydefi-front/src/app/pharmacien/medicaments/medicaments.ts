
import { Component, computed, signal, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';

import {
  MedicamentService,
  Medicament
} from '../services/medicament.service';

@Component({
  selector: 'app-medicaments',
  standalone: true,
  imports: [FormsModule],
  templateUrl: './medicaments.html',
  styleUrl: './medicaments.css'
})
export class Medicaments {

  private service = inject(MedicamentService);

  // Liste partagée avec le Dashboard
  meds = this.service.medicaments;

  recherche = signal('');

  nouveau = {
    nom: '',
    dosage: '',
    quantite: 0,
    seuil: 10,
    max: 100,
    expiration: new Date()
  };

  editionId: number | null = null;

  // Recherche
  visibles = computed(() => {
    const q = this.recherche().trim().toLowerCase();

    return this.meds().filter(m =>
      m.nom.toLowerCase().includes(q) ||
      m.dosage.toLowerCase().includes(q)
    );
  });

  // Statistiques
  total = computed(() => this.meds().length);

  disponibles = computed(() =>
    this.meds().filter(m => this.statut(m) === 'ok').length
  );

  stockFaible = computed(() =>
    this.meds().filter(m => this.statut(m) === 'faible').length
  );

  ruptures = computed(() =>
    this.meds().filter(m => this.statut(m) === 'rupture').length
  );

  // Statut
  statut(m: Medicament): string {
    if (m.quantite === 0) return 'rupture';
    if (m.quantite <= m.seuil) return 'faible';
    return 'ok';
  }

  libelle(m: Medicament): string {
    const statuts: Record<string, string> = {
      ok: 'Disponible',
      faible: 'Stock faible',
      rupture: 'Rupture'
    };

    return statuts[this.statut(m)];
  }

  // Ajouter
  ajouter(): void {
    if (
      !this.nouveau.nom.trim() ||
      !this.nouveau.dosage.trim()
    ) {
      alert('Veuillez remplir le nom et le dosage.');
      return;
    }

    if (
      this.nouveau.quantite < 0 ||
      this.nouveau.seuil < 0
    ) {
      alert('Les quantités doivent être positives.');
      return;
    }

    this.service.ajouter({
      ...this.nouveau
    });

    this.viderFormulaire();

    alert('Médicament ajouté avec succès !');
  }

  // Modifier
  modifier(m: Medicament): void {
    this.editionId = m.id;

    this.nouveau = {
      nom: m.nom,
      dosage: m.dosage,
      quantite: m.quantite,
      seuil: m.seuil,
      max: m.max,
      expiration: new Date(m.expiration)
    };

    window.scrollTo({
      top: 0,
      behavior: 'smooth'
    });
  }

  // Enregistrer modification
  enregistrerModification(): void {
    if (this.editionId === null) return;

    if (
      !this.nouveau.nom.trim() ||
      !this.nouveau.dosage.trim()
    ) {
      alert('Veuillez remplir les champs obligatoires.');
      return;
    }

    this.service.modifier({
      id: this.editionId,
      ...this.nouveau
    });

    this.viderFormulaire();

    alert('Médicament modifié avec succès !');
  }

  // Supprimer
  supprimer(m: Medicament): void {
    if (confirm(`Voulez-vous vraiment supprimer ${m.nom} ?`)) {
      this.service.supprimer(m.id);

      if (this.editionId === m.id) {
        this.viderFormulaire();
      }
    }
  }

  // Annuler / vider formulaire
  viderFormulaire(): void {
    this.editionId = null;

    this.nouveau = {
      nom: '',
      dosage: '',
      quantite: 0,
      seuil: 10,
      max: 100,
      expiration: new Date()
    };
  }
}
