import { Routes } from '@angular/router';
import { AuthGuard } from './guards/auth.guard';

export const routes: Routes = [
  {
    path: '',
    async loadComponent() {
      return await import('./pages/home/home.component').then(
        (m) => m.HomeComponent
      );
    },
  },
  {
    path: 'login',
    async loadComponent() {
      return await import('./pages/login/login.component').then(
        (m) => m.LoginComponent
      );
    },
    canActivate: [AuthGuard],
  },
  {
    path: 'forget-password',
    async loadComponent() {
      return await import('./pages/forget-password/forget-password.component').then(
        (m) => m.ForgetPasswordComponent
      );
    },
    canActivate: [AuthGuard],
  },
  {
    path: 'reset-password',
    async loadComponent() {
      return await import('./pages/reset-password/reset-password.component').then(
        (m) => m.ResetPasswordComponent
      );
    },
    canActivate: [AuthGuard],
  },
  {
    path: 'dashboard',
    loadChildren: () =>
      import('./pages/dashboard/dashboard.module').then(
        (m) => m.DashboardModule
      ),
  },
  {
    path: '404',
    async loadComponent() {
      return await import('./pages/not-found/not-found.component').then(
        (m) => m.NotFoundComponent
      );
    }
  },
  {
    path: '401',
    async loadComponent() {
      return await import('./pages/not-authorized/not-authorized.component').then(
        (m) => m.NotAuthorizedComponent
      );
    }
  },
  {
    path: '**',
    async loadComponent() {
      return await import('./pages/not-found/not-found.component').then(
        (m) => m.NotFoundComponent
      );
    },
  },
];
