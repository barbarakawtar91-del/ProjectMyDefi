
import { Component, computed, signal } from '@angular/core';
import { DatePipe } from '@angular/common';

type Statut = 'ok' | 'faible' | 'rupture';
type Filtre = 'tous' | 'reappro' | 'peremption';

interface Ligne {
  id: number;
  nom: string;
  dosage: string;
  quantite: number;
  seuil: number;
  max: number;
  expiration: Date;
}

interface Activite {
  titre: string;
  description: string;
  date: Date;
  type: 'stock' | 'commande' | 'alerte';
}

const dans = (jours: number) => {
  const d = new Date();
  d.setDate(d.getDate() + jours);
  return d;
};

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [DatePipe],
  templateUrl: './dashboard.html',
  styleUrl: './dashboard.css',
})
export class Dashboard {

  pharmacie = 'Pharmacie Al Amal';
  aujourdhui = new Date();

  lignes = signal<Ligne[]>([
    { id: 1, nom: 'Doliprane', dosage: '1000 mg', quantite: 86, seuil: 30, max: 120, expiration: dans(400) },
    { id: 2, nom: 'Amoxicilline', dosage: '500 mg', quantite: 12, seuil: 25, max: 80, expiration: dans(210) },
    { id: 3, nom: 'Ventoline', dosage: '100 µg', quantite: 0, seuil: 10, max: 40, expiration: dans(300) },
    { id: 4, nom: 'Spasfon', dosage: '80 mg', quantite: 44, seuil: 20, max: 60, expiration: dans(35) },
    { id: 5, nom: 'Augmentin', dosage: '1 g', quantite: 18, seuil: 15, max: 50, expiration: dans(52) },
    { id: 6, nom: 'Oméprazole', dosage: '20 mg', quantite: 9, seuil: 20, max: 70, expiration: dans(180) },
    { id: 7, nom: 'Aspégic', dosage: '500 mg', quantite: 61, seuil: 20, max: 90, expiration: dans(520) },
  ]);

  recherche = signal('');
  filtre = signal<Filtre>('tous');
  copie = signal(false);

  // Statistiques
  totalMedicaments = computed(() => this.lignes().length);

  totalBoites = computed(() =>
    this.lignes().reduce((total, l) => total + l.quantite, 0)
  );

  disponibles = computed(() =>
    this.lignes().filter(l => this.statut(l) === 'ok').length
  );

  stockFaible = computed(() =>
    this.lignes().filter(l => this.statut(l) === 'faible').length
  );

  ruptures = computed(() =>
    this.lignes().filter(l => this.statut(l) === 'rupture').length
  );

  aReappro = computed(() =>
    this.lignes().filter(l => l.quantite <= l.seuil)
  );

  perimes = computed(() =>
    this.lignes().filter(l => this.joursRestants(l) <= 60)
  );

  // Filtrage et recherche
  visibles = computed(() => {
    const q = this.recherche().trim().toLowerCase();
    const f = this.filtre();

    return this.lignes()
      .filter(l => !q || l.nom.toLowerCase().includes(q))
      .filter(l =>
        f === 'tous' ? true :
        f === 'reappro' ? l.quantite <= l.seuil :
        this.joursRestants(l) <= 60
      )
      .sort((a, b) => a.quantite / a.max - b.quantite / b.max);
  });

  // Activités de démonstration
  activites: Activite[] = [
    {
      titre: 'Stock vérifié',
      description: 'Vérification des niveaux de médicaments',
      date: dans(0),
      type: 'stock'
    },
    {
      titre: 'Alerte de réapprovisionnement',
      description: 'Ventoline nécessite un réapprovisionnement',
      date: dans(0),
      type: 'alerte'
    },
    {
      titre: 'Alerte de péremption',
      description: 'Spasfon arrive bientôt à expiration',
      date: dans(-1),
      type: 'alerte'
    },
    {
      titre: 'Gestion du stock',
      description: 'Consultation de la liste des médicaments',
      date: dans(-2),
      type: 'commande'
    }
  ];

  // Statut du médicament
  statut(l: Ligne): Statut {
    if (l.quantite === 0) return 'rupture';
    if (l.quantite <= l.seuil) return 'faible';
    return 'ok';
  }

  libelle(l: Ligne): string {
    return {
      ok: 'Disponible',
      faible: 'Stock faible',
      rupture: 'Rupture'
    }[this.statut(l)];
  }

  // Barre de stock
  pct(l: Ligne): number {
    return Math.min(100, (l.quantite / l.max) * 100);
  }

  seuilPct(l: Ligne): number {
    return Math.min(100, (l.seuil / l.max) * 100);
  }

  // Péremption
  joursRestants(l: Ligne): number {
    return Math.ceil(
      (l.expiration.getTime() - Date.now()) / 86400000
    );
  }

  // Quantité à commander
  quantiteCommande(l: Ligne): number {
    return Math.max(0, l.max - l.quantite);
  }

  // Recherche
  onRecherche(e: Event): void {
    this.recherche.set(
      (e.target as HTMLInputElement).value
    );
  }

  // Copier la liste de commande
  async copierListe(): Promise<void> {
    const texte = this.aReappro()
      .map(l =>
        `${l.nom} ${l.dosage} : ${this.quantiteCommande(l)} boîtes`
      )
      .join('\n');

    try {
      await navigator.clipboard.writeText(texte);
      this.copie.set(true);
      setTimeout(() => this.copie.set(false), 2500);
    } catch {
      this.copie.set(false);
    }
  }
}
