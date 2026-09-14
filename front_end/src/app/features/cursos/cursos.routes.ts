import { Routes } from '@angular/router';

export const CURSOS_ROUTES: Routes = [
  {
    path: '',
    loadComponent: () => import('./cursos-list/cursos-list.component').then((m) => m.CursosListComponent)
  },
  {
    path: 'novo',
    loadComponent: () => import('./curso-form/curso-form.component').then((m) => m.CursoFormComponent)
  },
  {
    path: ':id/editar',
    loadComponent: () => import('./curso-form/curso-form.component').then((m) => m.CursoFormComponent)
  }
];
