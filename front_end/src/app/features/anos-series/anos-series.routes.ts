import { Routes } from '@angular/router';

export const ANOS_SERIES_ROUTES: Routes = [
  {
    path: '',
    loadComponent: () =>
      import('./anos-series-list/anos-series-list.component').then((m) => m.AnosSeriesListComponent)
  },
  {
    path: 'novo',
    loadComponent: () => import('./ano-serie-form/ano-serie-form.component').then((m) => m.AnoSerieFormComponent)
  },
  {
    path: ':id/editar',
    loadComponent: () => import('./ano-serie-form/ano-serie-form.component').then((m) => m.AnoSerieFormComponent)
  }
];
