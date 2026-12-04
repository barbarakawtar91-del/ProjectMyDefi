
import { Component, computed, signal } from '@angular/core';
import { DatePipe } from '@angular/common';

type Statut = 'ok' | 'faible' | 'rupture';
type Filtre = 'tous' | 'reappro' | 'peremption';

interface Medicament {
  id: number;
  nom: string;
  dosage: string;
  quantite: number;
  seuil: number;
  max: number;
  prix: number;
  expiration: Date;
}

const dans = (jours: number): Date => {
  const date = new Date();
  date.setDate(date.getDate() + jours);
  return date;
};

@Component({
  selector: 'app-stock',
  imports: [DatePipe],
  templateUrl: './stock.html',
  styleUrl: './stock.css'
})
export class Stock {

  pharmacie = 'Pharmacie Al Amal';

  recherche = signal('');
  filtre = signal<Filtre>('tous');

  copie = signal(false);

  medicaments = signal<Medicament[]>([
    {
      id: 1,
      nom: 'Doliprane',
      dosage: '1000 mg',
      quantite: 86,
      seuil: 30,
      max: 120,
      prix: 25,
      expiration: dans(400)
    },
    {
      id: 2,
      nom: 'Amoxicilline',
      dosage: '500 mg',
      quantite: 12,
      seuil: 25,
      max: 80,
      prix: 45,
      expiration: dans(210)
    },
    {
      id: 3,
      nom: 'Ventoline',
      dosage: '100 µg',
      quantite: 0,
      seuil: 10,
      max: 40,
      prix: 65,
      expiration: dans(300)
    },
    {
      id: 4,
      nom: 'Spasfon',
      dosage: '80 mg',
      quantite: 44,
      seuil: 20,
      max: 60,
      prix: 32,
      expiration: dans(35)
    },
    {
      id: 5,
      nom: 'Augmentin',
      dosage: '1 g',
      quantite: 18,
      seuil: 25,
      max: 50,
      prix: 75,
      expiration: dans(52)
    },
    {
      id: 6,
      nom: 'Oméprazole',
      dosage: '20 mg',
      quantite: 9,
      seuil: 20,
      max: 70,
      prix: 38,
      expiration: dans(180)
    },
    {
      id: 7,
      nom: 'Aspégic',
      dosage: '500 mg',
      quantite: 61,
      seuil: 20,
      max: 90,
      prix: 28,
      expiration: dans(520)
    }
  ]);

  total = computed(() => this.medicaments().length);

  totalBoites = computed(() =>
    this.medicaments().reduce((total, m) => total + m.quantite, 0)
  );

  aReappro = computed(() =>
    this.medicaments().filter(m => m.quantite <= m.seuil)
  );

  ruptures = computed(() =>
    this.medicaments().filter(m => m.quantite === 0)
  );

  perimes = computed(() =>
    this.medicaments().filter(m => this.joursRestants(m) <= 60)
  );

  visibles = computed(() => {
    const recherche = this.recherche().trim().toLowerCase();
    const filtre = this.filtre();

    return this.medicaments()
      .filter(m =>
        m.nom.toLowerCase().includes(recherche) ||
        m.dosage.toLowerCase().includes(recherche)
      )
      .filter(m => {
        if (filtre === 'reappro') return m.quantite <= m.seuil;
        if (filtre === 'peremption') return this.joursRestants(m) <= 60;
        return true;
      });
  });

  statut(m: Medicament): Statut {
    if (m.quantite === 0) return 'rupture';
    if (m.quantite <= m.seuil) return 'faible';
    return 'ok';
  }

  libelle(m: Medicament): string {
    const statut = this.statut(m);

    if (statut === 'rupture') return 'Rupture';
    if (statut === 'faible') return 'Stock faible';

    return 'Disponible';
  }

  pourcentage(m: Medicament): number {
    return Math.min(100, (m.quantite / m.max) * 100);
  }

  joursRestants(m: Medicament): number {
    return Math.ceil(
      (m.expiration.getTime() - Date.now()) / 86400000
    );
  }

  onRecherche(event: Event): void {
    const valeur = (event.target as HTMLInputElement).value;
    this.recherche.set(valeur);
  }

  async copierListe(): Promise<void> {
    const texte = this.aReappro()
      .map(m => `${m.nom} ${m.dosage} : ${m.max - m.quantite} boîtes`)
      .join('\n');

    try {
      await navigator.clipboard.writeText(texte);
      this.copie.set(true);

      setTimeout(() => this.copie.set(false), 2500);
    } catch {
      alert('Impossible de copier la liste.');
    }
  }
}
