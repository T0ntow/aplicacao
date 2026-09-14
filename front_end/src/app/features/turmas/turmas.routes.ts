import { Routes } from '@angular/router';

export const TURMAS_ROUTES: Routes = [
  {
    path: '',
    loadComponent: () => import('./turmas-list/turmas-list.component').then((m) => m.TurmasListComponent)
  },
  {
    path: 'novo',
    loadComponent: () => import('./turma-form/turma-form.component').then((m) => m.TurmaFormComponent)
  },
  {
    path: ':id/editar',
    loadComponent: () => import('./turma-form/turma-form.component').then((m) => m.TurmaFormComponent)
  }
];
