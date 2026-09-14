import { Routes } from '@angular/router';

export const PERFIL_ALUNO_ROUTES: Routes = [
  {
    path: '',
    loadComponent: () => import('./busca/busca.component').then((m) => m.PerfilAlunoBuscaComponent)
  },
  {
    path: ':id',
    loadComponent: () => import('./perfil/perfil.component').then((m) => m.PerfilAlunoComponent)
  },
  {
    path: ':id/emprestimo',
    loadComponent: () => import('./emprestimo/emprestimo.component').then((m) => m.EmprestimoFlowComponent)
  },
  {
    path: ':id/devolucao',
    loadComponent: () =>
      import('./devolucao-lote/devolucao-lote.component').then((m) => m.DevolucaoLoteFlowComponent)
  }
];
