import { Routes } from '@angular/router';

export const DEVOLUCOES_ROUTES: Routes = [
  {
    path: '',
    loadComponent: () => import('./devolucoes-list/devolucoes-list.component').then((m) => m.DevolucoesListComponent)
  },
  {
    path: 'novo',
    loadComponent: () => import('./devolucao-form/devolucao-form.component').then((m) => m.DevolucaoFormComponent)
  }
];
