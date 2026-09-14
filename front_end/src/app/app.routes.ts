import { Routes } from '@angular/router';
import { authGuard } from './core/guards/auth.guard';
import { LayoutComponent } from './shared/components/layout/layout.component';

export const routes: Routes = [
  {
    path: 'auth',
    loadChildren: () => import('./features/auth/auth.routes').then((m) => m.AUTH_ROUTES)
  },
  {
    path: '',
    component: LayoutComponent,
    canActivate: [authGuard],
    children: [
      { path: '', pathMatch: 'full', redirectTo: 'dashboard' },
      {
        path: 'dashboard',
        loadChildren: () => import('./features/dashboard/dashboard.routes').then((m) => m.DASHBOARD_ROUTES)
      },
      {
        path: 'livros',
        loadChildren: () => import('./features/livros/livros.routes').then((m) => m.LIVROS_ROUTES)
      },
      {
        path: 'turmas',
        loadChildren: () => import('./features/turmas/turmas.routes').then((m) => m.TURMAS_ROUTES)
      },
      {
        path: 'alunos',
        loadChildren: () => import('./features/alunos/alunos.routes').then((m) => m.ALUNOS_ROUTES)
      },
      {
        path: 'distribuicoes',
        loadChildren: () =>
          import('./features/distribuicoes/distribuicoes.routes').then((m) => m.DISTRIBUICOES_ROUTES)
      },
      {
        path: 'devolucoes',
        loadChildren: () => import('./features/devolucoes/devolucoes.routes').then((m) => m.DEVOLUCOES_ROUTES)
      },
      {
        path: 'relatorios',
        loadChildren: () => import('./features/relatorios/relatorios.routes').then((m) => m.RELATORIOS_ROUTES)
      },
      {
        path: 'atividades',
        loadChildren: () => import('./features/atividades/atividades.routes').then((m) => m.ATIVIDADES_ROUTES)
      },
      {
        path: 'cursos',
        loadChildren: () => import('./features/cursos/cursos.routes').then((m) => m.CURSOS_ROUTES)
      },
      {
        path: 'anos-series',
        loadChildren: () => import('./features/anos-series/anos-series.routes').then((m) => m.ANOS_SERIES_ROUTES)
      },
      {
        path: 'perfil-aluno',
        loadChildren: () => import('./features/perfil-aluno/perfil-aluno.routes').then((m) => m.PERFIL_ALUNO_ROUTES)
      }
    ]
  },
  { path: '**', redirectTo: 'dashboard' }
];
