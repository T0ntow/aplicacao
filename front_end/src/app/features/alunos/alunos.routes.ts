import { Routes } from '@angular/router';

export const ALUNOS_ROUTES: Routes = [
  {
    path: '',
    loadComponent: () => import('./alunos-list/alunos-list.component').then((m) => m.AlunosListComponent)
  },
  {
    path: 'novo',
    loadComponent: () => import('./aluno-form/aluno-form.component').then((m) => m.AlunoFormComponent)
  },
  {
    path: ':id/editar',
    loadComponent: () => import('./aluno-form/aluno-form.component').then((m) => m.AlunoFormComponent)
  },
  {
    path: 'importar',
    loadComponent: () => import('./importacao/importacao.component').then((m) => m.AlunosImportacaoComponent)
  }
];
