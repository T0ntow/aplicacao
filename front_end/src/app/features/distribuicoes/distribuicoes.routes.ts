import { Routes } from '@angular/router';

export const DISTRIBUICOES_ROUTES: Routes = [
  {
    path: '',
    loadComponent: () =>
      import('./distribuicoes-list/distribuicoes-list.component').then((m) => m.DistribuicoesListComponent)
  },
  {
    path: 'novo',
    loadComponent: () =>
      import('./distribuicao-form/distribuicao-form.component').then((m) => m.DistribuicaoFormComponent)
  },
  {
    path: 'kit',
    loadComponent: () =>
      import('./distribuicao-kit/distribuicao-kit.component').then((m) => m.DistribuicaoKitComponent)
  }
];
