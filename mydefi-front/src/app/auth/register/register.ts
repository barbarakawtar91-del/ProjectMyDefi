

import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';

import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-register',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterLink],
  templateUrl: './register.html',
  styleUrl: './register.css'
})
export class Register {

  private fb = inject(FormBuilder);
  private auth = inject(AuthService);
  private router = inject(Router);

  chargement = false;
  erreur = '';

  formulaire = this.fb.nonNullable.group({
    nom: ['', [Validators.required, Validators.minLength(3)]],
    email: ['', [Validators.required, Validators.email]],
    motDePasse: ['', [Validators.required, Validators.minLength(8)]],
    role: ['PATIENT' as 'PATIENT' | 'PHARMACIEN', Validators.required],

    // Informations pharmacie
    nomPharmacie: [''],
    adresse: [''],
    telephone: [''],
    latitude: [0],
    longitude: [0]
  });

  inscrire(): void {

    this.erreur = '';

    if (this.formulaire.invalid) {
      this.formulaire.markAllAsTouched();
      return;
    }

    const donnees = this.formulaire.getRawValue();

    // Vérification des informations du pharmacien
    if (donnees.role === 'PHARMACIEN') {

      if (
        !donnees.nomPharmacie.trim() ||
        !donnees.adresse.trim() ||
        !donnees.telephone.trim()
      ) {
        this.erreur =
          'Veuillez renseigner le nom, l’adresse et le téléphone de votre pharmacie.';
        return;
      }
    }

    this.chargement = true;

    this.auth.inscrire(donnees).subscribe({

      next: () => {

        // Connexion automatique après inscription
        this.auth.login(
          donnees.email,
          donnees.motDePasse
        ).subscribe({

          next: (utilisateur) => {

            this.chargement = false;

            this.router.navigateByUrl(
              this.auth.accueilDe(utilisateur.role)
            );
          },

          error: () => {

            this.chargement = false;

            this.erreur =
              'Compte créé, mais connexion impossible. Connectez-vous manuellement.';
          }
        });
      },

      error: (err) => {

        this.chargement = false;

        this.erreur =
          err.error?.detail ||
          err.error?.message ||
          'Une erreur est survenue pendant l’inscription.';
      }
    });
  }
}
