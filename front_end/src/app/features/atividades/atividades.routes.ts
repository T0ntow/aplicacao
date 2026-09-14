import { Routes } from '@angular/router';

export const ATIVIDADES_ROUTES: Routes = [
  {
    path: '',
    loadComponent: () =>
      import('./atividades-list/atividades-list.component').then((m) => m.AtividadesListComponent)
  }
];
