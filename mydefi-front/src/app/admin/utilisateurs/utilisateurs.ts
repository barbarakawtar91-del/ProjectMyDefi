
import { Component, OnInit, computed, signal, inject } from '@angular/core';
import { UtilisateurService, Utilisateur } from '../../services/utilisateur.service';

type Role = 'PATIENT' | 'PHARMACIEN' | 'ADMIN';
type Filtre = Role | 'tous';

@Component({
  selector: 'app-utilisateurs',
  templateUrl: './utilisateurs.html',
  styleUrl: './utilisateurs.css',
})
export class Utilisateurs implements OnInit {

  private service = inject(UtilisateurService);

  liste = signal<Utilisateur[]>([]);
  recherche = signal('');
  filtre = signal<Filtre>('tous');
  aSupprimer = signal<number | null>(null);

  chargement = signal(true);
  erreur = signal('');

  libelles: Record<Role, string> = {
    PATIENT: 'Patient',
    PHARMACIEN: 'Pharmacien',
    ADMIN: 'Administrateur'
  };

  ngOnInit() {
    this.chargerUtilisateurs();
  }

  // Charger les utilisateurs depuis PostgreSQL
  chargerUtilisateurs() {
    this.chargement.set(true);
    this.erreur.set('');

    this.service.getUtilisateurs().subscribe({
      next: (data) => {
        this.liste.set(data);
        this.chargement.set(false);
      },
      error: (err) => {
        console.error(err);
        this.erreur.set('Impossible de charger les utilisateurs.');
        this.chargement.set(false);
      }
    });
  }

  onglets = computed(() => {
    const l = this.liste();

    return [
      { cle: 'tous' as Filtre, libelle: 'Tous', nombre: l.length },
      { cle: 'PATIENT' as Filtre, libelle: 'Patients', nombre: l.filter(u => u.role === 'PATIENT').length },
      { cle: 'PHARMACIEN' as Filtre, libelle: 'Pharmaciens', nombre: l.filter(u => u.role === 'PHARMACIEN').length },
      { cle: 'ADMIN' as Filtre, libelle: 'Admins', nombre: l.filter(u => u.role === 'ADMIN').length },
    ];
  });

  visibles = computed(() => {
    const q = this.recherche().trim().toLowerCase();

    return this.liste().filter(u =>
      (this.filtre() === 'tous' || u.role === this.filtre()) &&
      (!q ||
        u.nom.toLowerCase().includes(q) ||
        u.email.toLowerCase().includes(q))
    );
  });

  // Activer / désactiver réellement dans PostgreSQL
  basculer(u: Utilisateur) {
    const nouvelEtat = !u.actif;

    this.service.modifierStatut(u.id, nouvelEtat).subscribe({
      next: (updated) => {
        this.liste.update(l =>
          l.map(x => x.id === u.id ? updated : x)
        );
      },
      error: (err) => {
        console.error(err);
        this.erreur.set('Impossible de modifier le statut du compte.');
      }
    });
  }

  demanderSuppression(u: Utilisateur) {
    this.aSupprimer.set(u.id);
  }

  annuler() {
    this.aSupprimer.set(null);
  }

  // Suppression à connecter après ajout du DELETE backend
  supprimer(u: Utilisateur) {
    this.erreur.set('La suppression sera activée après la création de la route DELETE dans Spring Boot.');
    this.aSupprimer.set(null);
  }

  initiale(u: Utilisateur) {
    return u.nom.charAt(0).toUpperCase();
  }

  onRecherche(e: Event) {
    this.recherche.set((e.target as HTMLInputElement).value);
  }
}
