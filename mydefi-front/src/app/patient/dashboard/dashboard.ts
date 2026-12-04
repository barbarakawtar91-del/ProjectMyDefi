
import { Component, inject } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [RouterLink, RouterLinkActive],
  templateUrl: './dashboard.html',
  styleUrl: './dashboard.css',
})
export class Dashboard {

  private auth = inject(AuthService);

  get patient() {
    const utilisateur = this.auth.utilisateur();

    return {
      nom: utilisateur?.nom || 'Patient',
      email: utilisateur?.email || '',
      telephone: utilisateur?.telephoneUtilisateur
        || utilisateur?.telephone || '',
      ville: utilisateur?.ville || '',
      role: 'Patient'
    };
  }

  get nomPatient(): string {
    return this.patient.nom;
  }

  get initiale(): string {
    return this.nomPatient.trim().charAt(0).toUpperCase();
  }

}
