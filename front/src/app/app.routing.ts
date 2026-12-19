import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Routes, RouterModule } from '@angular/router';

import { AdminLayoutComponent } from './layouts/admin-layout/admin-layout.component'; // USER (tu layout actual)
import { AuthLayoutComponent } from './layouts/auth-layout/auth-layout.component';
import { ProfessionalLayoutComponent } from './layouts/professional-layout/professional-layout.component';
import { AdministradorLayoutComponent } from './layouts/administrador-layout/administrador-layout.component'; // ✅ NUEVO

import { AuthGuard } from './guards/auth.guard';

const routes: Routes = [
  { path: '', redirectTo: 'login', pathMatch: 'full' },

  // =========================
  // 1) AUTH
  // =========================
  {
    path: '',
    component: AuthLayoutComponent,
    children: [
      {
        path: '',
        loadChildren: () =>
          import('src/app/layouts/auth-layout/auth-layout.module').then(m => m.AuthLayoutModule),
      },
    ],
  },

  // =========================
  // 2) PROFESSIONAL
  // =========================
  {
    path: 'professional',
    component: ProfessionalLayoutComponent,
    canActivate: [AuthGuard],
    children: [
      {
        path: '',
        loadChildren: () =>
          import('./layouts/professional-layout/professional-layout.module').then(m => m.ProfessionalLayoutModule),
      },
    ],
  },

  // =========================
  // 3) ADMIN ✅ NUEVO
  // =========================
  {
    path: 'admin',
    component: AdministradorLayoutComponent,
    canActivate: [AuthGuard],
    children: [
      {
        path: '',
        loadChildren: () =>
          import('./layouts/administrador-layout/administrador-layout.module').then(m => m.AdministradorLayoutModule),
      },
    ],
  },

  // =========================
  // 4) USER (tu AdminLayout actual)
  // =========================
  {
    path: '',
    component: AdminLayoutComponent,
    canActivate: [AuthGuard],
    children: [
      {
        path: '',
        loadChildren: () =>
          import('src/app/layouts/admin-layout/admin-layout.module').then(m => m.AdminLayoutModule),
      },
    ],
  },

  { path: '**', redirectTo: 'login' },
];

@NgModule({
  imports: [CommonModule, RouterModule.forRoot(routes, { useHash: true })],
  exports: [RouterModule],
})
export class AppRoutingModule {}