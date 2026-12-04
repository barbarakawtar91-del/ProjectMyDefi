
import { Routes } from '@angular/router';

// Accueil
import { AccueilComponent } from './accueil/accueil';

// Authentification
import { Login } from './auth/login/login';
import { Register } from './auth/register/register';

// Recherche
import { RechercheComponent } from './recherche/recherche.component';

// Espace Patient
import { Dashboard as PatientDashboard } from './patient/dashboard/dashboard';
import { Profil as PatientProfil } from './patient/profil/profil';

// Espace Pharmacien
import { PharmacienLayout } from './pharmacien/layout/layout';
import { Dashboard as PharmacienDashboard } from './pharmacien/dashboard/dashboard';
import { Stock } from './pharmacien/stock/stock';
import { Medicaments as PharmacienMedicaments } from './pharmacien/medicaments/medicaments';
import { Profil as PharmacienProfil } from './pharmacien/profil/profil';

// Espace Administrateur
import { Dashboard as AdminDashboard } from './admin/dashboard/dashboard';
import { Medicaments as AdminMedicaments } from './admin/medicaments/medicaments';
import { Pharmacies as AdminPharmacies } from './admin/pharmacies/pharmacies';
import { Utilisateurs } from './admin/utilisateurs/utilisateurs';

export const routes: Routes = [

  // ACCUEIL
  {
    path: '',
    component: AccueilComponent
  },

  // AUTHENTIFICATION
  {
    path: 'login',
    component: Login
  },
  {
    path: 'register',
    component: Register
  },

  // PATIENT
  {
    path: 'patient',
    redirectTo: 'patient/dashboard',
    pathMatch: 'full'
  },
  {
    path: 'patient/dashboard',
    component: PatientDashboard
  },
  {
    path: 'patient/recherche',
    component: RechercheComponent
  },
  {
    path: 'patient/profil',
    component: PatientProfil
  },

  {
    path: 'recherche',
    redirectTo: 'patient/recherche',
    pathMatch: 'full'
  },

 
   // PHARMACIEN
  {
    path: 'pharmacien',
    component: PharmacienLayout,
    children: [
      { path: '', redirectTo: 'dashboard', pathMatch: 'full' },
      { path: 'dashboard', component: PharmacienDashboard },
      { path: 'stock', component: Stock },
      { path: 'medicaments', component: PharmacienMedicaments },
      { path: 'profil', component: PharmacienProfil },
    ],
  },
  // ADMIN
  {
    path: 'admin',
    redirectTo: 'admin/dashboard',
    pathMatch: 'full'
  },
  {
    path: 'admin/dashboard',
    component: AdminDashboard
  },
  {
    path: 'admin/medicaments',
    component: AdminMedicaments
  },
  {
    path: 'admin/pharmacies',
    component: AdminPharmacies
  },
  {
    path: 'admin/utilisateurs',
    component: Utilisateurs
  },

  // ROUTE INCONNUE
  {
    path: '**',
    redirectTo: ''
  }
];
