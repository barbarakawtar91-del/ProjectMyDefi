
import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';

import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterLink],
  templateUrl: './login.html',
  styleUrl: './login.css'
})
export class Login {

  private fb = inject(FormBuilder);
  private auth = inject(AuthService);
  private router = inject(Router);

  chargement = false;
  erreur = '';

  formulaire = this.fb.nonNullable.group({
    email: ['', [Validators.required, Validators.email]],
    motDePasse: ['', Validators.required]
  });

  connecter(): void {

    this.erreur = '';

    if (this.formulaire.invalid) {
      this.formulaire.markAllAsTouched();
      return;
    }

    this.chargement = true;

    const { email, motDePasse } = this.formulaire.getRawValue();

    this.auth.login(email, motDePasse).subscribe({
      next: (utilisateur) => {
        this.chargement = false;

        this.router.navigateByUrl(
          this.auth.accueilDe(utilisateur.role)
        );
      },

      error: (err) => {
        this.chargement = false;

        this.erreur =
          err.error?.detail ||
          err.error?.message ||
          'Email ou mot de passe incorrect.';
      }
    });
  }
}
