import { Routes } from '@angular/router';
import { adminGuard } from '../../core/guards/role.guard';
import { authGuard } from '../../core/guards/auth.guard';

export const AUTH_ROUTES: Routes = [
  {
    path: 'login',
    loadComponent: () => import('./login/login.component').then((m) => m.LoginComponent)
  },
  {
    path: 'usuarios/novo',
    canActivate: [authGuard, adminGuard],
    loadComponent: () => import('./register/register.component').then((m) => m.RegisterComponent)
  },
  { path: '', pathMatch: 'full', redirectTo: 'login' }
];
