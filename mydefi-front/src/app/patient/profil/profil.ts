
import { Component, computed, inject, signal } from '@angular/core';

import {
  AbstractControl,
  FormBuilder,
  ReactiveFormsModule,
  ValidationErrors,
  Validators
} from '@angular/forms';

import {
  Router,
  RouterLink,
  RouterLinkActive
} from '@angular/router';

import { AuthService } from '../../services/auth.service';

// VALIDATION DU TELEPHONE MAROCAIN
function telMarocain(c: AbstractControl): ValidationErrors | null {

  const v = String(c.value ?? '').replace(/[\s.-]/g, '');

  return !v || /^(\+212|0)[5-7]\d{8}$/.test(v)
    ? null
    : { telephone: true };
}

@Component({
  selector: 'app-patient-profil',
  imports: [
    ReactiveFormsModule,
    RouterLink,
    RouterLinkActive
  ],
  templateUrl: './profil.html',
  styleUrl: './profil.css',
})
export class Profil {

  private fb = inject(FormBuilder);
  private auth = inject(AuthService);
  private router = inject(Router);

  // UTILISATEUR CONNECTE
  patient = computed(() => this.auth.utilisateur());

  // ROLE DU PATIENT
  roleLabel = computed(() => {

    switch (this.patient()?.role) {

      case 'PATIENT':
        return 'Patient';

      case 'PHARMACIEN':
        return 'Pharmacien';

      case 'ADMIN':
        return 'Administrateur';

      default:
        return 'Patient';
    }
  });

  // INITIALE DU NOM
  initiale = computed(() => {

    const nom = this.patient()?.nom?.trim() || 'Patient';

    return nom.charAt(0).toUpperCase();
  });

  // MESSAGE DU FORMULAIRE
  message = signal('');

  // FORMULAIRE DU PROFIL
  form = this.fb.nonNullable.group({

    nom: [
      this.patient()?.nom ?? '',
      [
        Validators.required,
        Validators.minLength(2)
      ]
    ],

    email: [{
      value: this.patient()?.email ?? '',
      disabled: true
    }],

    telephone: [
      this.patient()?.telephoneUtilisateur
        ?? this.patient()?.telephone
        ?? '',
      [telMarocain]
    ],

    ville: [
      this.patient()?.ville ?? ''
    ]

  });

  // CONTROLES DU FORMULAIRE
  get nom() {
    return this.form.controls.nom;
  }

  get telephone() {
    return this.form.controls.telephone;
  }

  // ENREGISTRER LES MODIFICATIONS
  enregistrer(): void {

    this.message.set('');

    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    const utilisateur = this.patient();

    if (!utilisateur) {
      this.router.navigateByUrl('/login');
      return;
    }

    const valeurs = this.form.getRawValue();

    // ACTUALISATION LOCALE DE LA SESSION
    this.auth.actualiserUtilisateur({

      ...utilisateur,

      nom: valeurs.nom.trim(),
      telephone: valeurs.telephone.trim(),
      telephoneUtilisateur: valeurs.telephone.trim(),
      ville: valeurs.ville.trim()

    });

    this.message.set(
      'Profil actualisé localement. La sauvegarde serveur reste à connecter.'
    );

    this.form.markAsPristine();
  }

  // DECONNEXION
  deconnecter(): void {

    this.auth.deconnecter();

    this.router.navigateByUrl('/login');
  }

}
