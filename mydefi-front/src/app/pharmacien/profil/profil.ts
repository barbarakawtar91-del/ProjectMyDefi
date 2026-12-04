import { Component, inject, signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { AbstractControl, FormBuilder, ReactiveFormsModule, ValidationErrors, Validators } from '@angular/forms';
import { RouterLink } from '@angular/router';

// Accepte 0535000000, 05 35 00 00 00 ou +212535000000
function telMarocain(c: AbstractControl): ValidationErrors | null {
  const v = String(c.value ?? '').replace(/[\s.-]/g, '');
  return !v || /^(\+212|0)[5-7]\d{8}$/.test(v) ? null : { telephone: true };
}

type Ton = 'ok' | 'info' | 'erreur';

@Component({
  selector: 'app-pharmacien-profil',
  imports: [ReactiveFormsModule, RouterLink],
  templateUrl: './profil.html',
  styleUrl: './profil.css',
})
export class Profil {
  private fb = inject(FormBuilder);

  // TODO: charger les vraies valeurs depuis ton API
  form = this.fb.group({
    nom: this.fb.nonNullable.control('Pharmacie Al Amal', [Validators.required, Validators.minLength(2)]),
    adresse: this.fb.nonNullable.control(''),
    ville: this.fb.nonNullable.control('Fès'),
    telephone: this.fb.nonNullable.control('', [telMarocain]),
    horaires: this.fb.nonNullable.control(''),
    latitude: this.fb.control<number | null>(null, [Validators.min(-90), Validators.max(90)]),
    longitude: this.fb.control<number | null>(null, [Validators.min(-180), Validators.max(180)]),
  });

  // Valeurs en direct pour l'aperçu
  valeurs = toSignal(this.form.valueChanges, { initialValue: this.form.value });

  message = signal<{ texte: string; ton: Ton } | null>(null);
  localisation = signal(false);

  get nom() { return this.form.controls.nom; }
  get telephone() { return this.form.controls.telephone; }
  get latitude() { return this.form.controls.latitude; }
  get longitude() { return this.form.controls.longitude; }

  utiliserPosition() {
    if (!navigator.geolocation) {
      this.message.set({ texte: 'La géolocalisation n’est pas disponible sur cet appareil.', ton: 'erreur' });
      return;
    }
    this.localisation.set(true);
    this.message.set(null);

    navigator.geolocation.getCurrentPosition(
      p => {
        this.form.patchValue({
          latitude: +p.coords.latitude.toFixed(6),
          longitude: +p.coords.longitude.toFixed(6),
        });
        this.form.markAsDirty();
        this.localisation.set(false);
        this.message.set({ texte: 'Position récupérée. Pensez à enregistrer.', ton: 'info' });
      },
      () => {
        this.localisation.set(false);
        this.message.set({ texte: 'Position indisponible. Saisissez les coordonnées à la main.', ton: 'erreur' });
      },
      { timeout: 10000 },
    );
  }

  enregistrer() {
    this.message.set(null);
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      this.message.set({ texte: 'Corrigez les champs en rouge avant d’enregistrer.', ton: 'erreur' });
      return;
    }
    // TODO: appel PUT vers le backend pour enregistrer vraiment
    this.message.set({ texte: 'Profil enregistré (démo : pas encore envoyé au serveur).', ton: 'ok' });
  }
}