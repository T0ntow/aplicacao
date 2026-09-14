import { Routes } from '@angular/router';

export const LIVROS_ROUTES: Routes = [
  {
    path: '',
    loadComponent: () => import('./livros-list/livros-list.component').then((m) => m.LivrosListComponent)
  },
  {
    path: 'novo',
    loadComponent: () => import('./livro-form/livro-form.component').then((m) => m.LivroFormComponent)
  },
  {
    path: ':id/editar',
    loadComponent: () => import('./livro-form/livro-form.component').then((m) => m.LivroFormComponent)
  },
  {
    path: ':id/exemplares',
    loadComponent: () => import('./exemplares/exemplares.component').then((m) => m.ExemplaresComponent)
  }
];
