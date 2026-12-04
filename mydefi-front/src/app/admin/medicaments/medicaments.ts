import { Component, computed, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';

interface Produit { id: number; nom: string; dosage: string; forme: string; }

@Component({
  selector: 'app-admin-medicaments',
  imports: [FormsModule],
  templateUrl: './medicaments.html',
  styleUrl: './medicaments.css',
})
export class Medicaments {
  // TODO: remplacer par l'appel à ton API (MedicamentRepository)
  produits = signal<Produit[]>([
    { id: 1, nom: 'Doliprane', dosage: '1000 mg', forme: 'Comprimé' },
    { id: 2, nom: 'Ventoline', dosage: '100 µg', forme: 'Inhalateur' },
    { id: 3, nom: 'Amoxicilline', dosage: '500 mg', forme: 'Gélule' },
  ]);

  formes = ['Comprimé', 'Gélule', 'Sirop', 'Inhalateur', 'Injectable', 'Pommade', 'Suppositoire', 'Autre'];

  recherche = signal('');
  nouveau = { nom: '', dosage: '', forme: 'Comprimé' };
  erreur = signal('');
  succes = signal('');
  aSupprimer = signal<number | null>(null);

  visibles = computed(() => {
    const q = this.recherche().trim().toLowerCase();
    return this.produits().filter(p =>
      !q || p.nom.toLowerCase().includes(q) || p.dosage.toLowerCase().includes(q));
  });

  ajouter() {
    this.erreur.set('');
    this.succes.set('');

    const nom = this.nouveau.nom.trim();
    const dosage = this.nouveau.dosage.trim();
    const forme = this.nouveau.forme;

    if (!nom) {
      this.erreur.set('Le nom du médicament est obligatoire.');
      return;
    }

    const existe = this.produits().some(p =>
      p.nom.toLowerCase() === nom.toLowerCase() &&
      p.dosage.toLowerCase() === dosage.toLowerCase() &&
      p.forme === forme);
    if (existe) {
      this.erreur.set('Ce médicament existe déjà avec ce dosage et cette forme.');
      return;
    }

    // TODO: POST vers l'API pour enregistrer le médicament
    this.produits.update(l => [{ id: Date.now(), nom, dosage, forme }, ...l]);
    this.nouveau = { nom: '', dosage: '', forme: 'Comprimé' };
    this.succes.set(`« ${nom} » a été ajouté au catalogue.`);
  }

  demanderSuppression(p: Produit) { this.aSupprimer.set(p.id); }
  annuler() { this.aSupprimer.set(null); }

  supprimer(p: Produit) {
    // TODO: DELETE vers l'API
    this.produits.update(l => l.filter(x => x.id !== p.id));
    this.aSupprimer.set(null);
  }

  onRecherche(e: Event) { this.recherche.set((e.target as HTMLInputElement).value); }
}