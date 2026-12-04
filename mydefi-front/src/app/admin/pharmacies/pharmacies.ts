import { Component, computed, signal } from '@angular/core';

type Etat = 'attente' | 'validee' | 'refusee';
interface Pharmacie { id: number; nom: string; ville: string; responsable: string; etat: Etat; }

@Component({
  selector: 'app-pharmacies',
  templateUrl: './pharmacies.html',
  styleUrl: './pharmacies.css',
})
export class Pharmacies {
  // TODO: remplacer par l'appel à ton API
  liste = signal<Pharmacie[]>([
    { id: 1, nom: 'Pharmacie Al Amal', ville: 'Fès', responsable: 'Dr Benali', etat: 'attente' },
    { id: 2, nom: 'Pharmacie Atlas', ville: 'Rabat', responsable: 'Dr Idrissi', etat: 'validee' },
    { id: 3, nom: 'Pharmacie Centrale', ville: 'Salé', responsable: 'Dr Tazi', etat: 'attente' },
  ]);

  filtre = signal<Etat | 'toutes'>('toutes');
  libelles: Record<Etat, string> = { attente: 'En attente', validee: 'Validée', refusee: 'Refusée' };

  onglets = computed(() => {
    const l = this.liste();
    return [
      { cle: 'toutes' as const, libelle: 'Toutes', nombre: l.length },
      { cle: 'attente' as const, libelle: 'En attente', nombre: l.filter(p => p.etat === 'attente').length },
      { cle: 'validee' as const, libelle: 'Validées', nombre: l.filter(p => p.etat === 'validee').length },
      { cle: 'refusee' as const, libelle: 'Refusées', nombre: l.filter(p => p.etat === 'refusee').length },
    ];
  });

  visibles = computed(() =>
    this.liste().filter(p => this.filtre() === 'toutes' || p.etat === this.filtre()));

  decider(p: Pharmacie, etat: Etat) {
    // TODO: appel API pour enregistrer la décision
    this.liste.update(l => l.map(x => x.id === p.id ? { ...x, etat } : x));
  }
}