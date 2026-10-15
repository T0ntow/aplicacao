import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressBarModule } from '@angular/material/progress-bar';
import { RouterLink } from '@angular/router';
import { forkJoin, of } from 'rxjs';
import { catchError, finalize } from 'rxjs/operators';
import { DashboardService } from '../../core/services/dashboard.service';
import { TurmaService } from '../../core/services/turma.service';
import { DistribuicaoService } from '../../core/services/distribuicao.service';
import { AtividadeService } from '../../core/services/atividade.service';
import { RelatorioService } from '../../core/services/relatorio.service';
import { AtividadeRecente, DashboardResumo, Distribuicao, Turma } from '../../core/models';
import { NotificationService } from '../../shared/services/notification.service';
import { downloadBlob, filenameFromContentDisposition } from '../../shared/utils/download.util';
import { atividadeDotClass, tempoRelativo } from '../../shared/utils/atividade.util';
import { BarChartComponent } from '../../shared/components/bar-chart/bar-chart.component';

interface StatTile {
  label: string;
  value: number;
  icon: string;
  colorClass: string;
  link?: string;
  contexto?: string;
}

interface LivroRanking {
  titulo: string;
  total: number;
}

const MESES_ABREV = ['Jan', 'Fev', 'Mar', 'Abr', 'Mai', 'Jun', 'Jul', 'Ago', 'Set', 'Out', 'Nov', 'Dez'];
const MAX_LIVROS_RANKING = 5;

interface TurmaStatusLinha {
  turma: Turma;
  totalAlunos: number;
  livrosDistribuidos: number;
  progresso: number;
  status: 'completo' | 'emAndamento' | 'pendente';
}

const MAX_TURMAS_PAINEL = 5;
const MAX_ATIVIDADES_PAINEL = 5;

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [MatCardModule, MatIconModule, MatProgressBarModule, MatButtonModule, RouterLink, BarChartComponent],
  templateUrl: './dashboard.component.html',
  styleUrl: './dashboard.component.scss'
})
export class DashboardComponent implements OnInit {
  private readonly dashboardService = inject(DashboardService);
  private readonly turmaService = inject(TurmaService);
  private readonly distribuicaoService = inject(DistribuicaoService);
  private readonly atividadeService = inject(AtividadeService);
  private readonly relatorioService = inject(RelatorioService);
  private readonly notification = inject(NotificationService);

  readonly loading = signal(true);
  readonly loadingStatusTurmas = signal(true);
  readonly loadingAtividades = signal(true);
  readonly loadingGrafico = signal(true);
  readonly exportando = signal(false);
  readonly resumo = signal<DashboardResumo | null>(null);
  readonly tiles = signal<StatTile[]>([]);
  readonly statusTurmas = signal<TurmaStatusLinha[]>([]);
  readonly atividades = signal<AtividadeRecente[]>([]);

  readonly distribuicoesPorMes = signal<number[]>(new Array(12).fill(0));
  readonly livrosRanking = signal<LivroRanking[]>([]);
  readonly mesesLabels = MESES_ABREV;
  readonly anoCorrente = new Date().getFullYear();

  readonly maxRanking = computed(() => Math.max(1, ...this.livrosRanking().map((l) => l.total)));

  readonly tempoRelativo = tempoRelativo;
  readonly atividadeIconClass = atividadeDotClass;

  ngOnInit(): void {
    this.carregarResumo();
    this.carregarStatusDistribuicao();
    this.carregarAtividades();
    this.carregarGraficosDistribuicoes();
  }

  /**
   * Agrega, no cliente, as distribuições reais retornadas por DistribuicaoService.listar()
   * em (a) contagem por mês do ano corrente, para o gráfico de barras, e
   * (b) ranking de livros mais distribuídos, a partir de exemplar.livro.titulo.
   * Nenhum dado fictício é usado e nenhum endpoint novo é criado.
   */
  carregarGraficosDistribuicoes(): void {
    this.loadingGrafico.set(true);
    this.distribuicaoService
      .listar()
      .pipe(
        catchError(() => of({ data: [] as Distribuicao[], total: 0 })),
        finalize(() => this.loadingGrafico.set(false))
      )
      .subscribe(({ data: distribuicoes }) => {
        const contagemPorMes = new Array(12).fill(0);
        const contagemPorLivro = new Map<string, number>();

        for (const distribuicao of distribuicoes) {
          const data = new Date(distribuicao.dataDistribuicao);
          if (!Number.isNaN(data.getTime()) && data.getFullYear() === this.anoCorrente) {
            contagemPorMes[data.getMonth()] += 1;
          }

          const titulo = distribuicao.exemplar?.livro?.titulo;
          if (titulo) {
            contagemPorLivro.set(titulo, (contagemPorLivro.get(titulo) ?? 0) + 1);
          }
        }

        this.distribuicoesPorMes.set(contagemPorMes);
        this.livrosRanking.set(
          Array.from(contagemPorLivro.entries())
            .map(([titulo, total]) => ({ titulo, total }))
            .sort((a, b) => b.total - a.total)
            .slice(0, MAX_LIVROS_RANKING)
        );
      });
  }

  carregarResumo(): void {
    this.loading.set(true);
    this.dashboardService
      .resumo()
      .pipe(finalize(() => this.loading.set(false)))
      .subscribe({
        next: (resumo) => {
          this.resumo.set(resumo);
          this.tiles.set(this.montarTiles(resumo));
        },
        error: (error) => {
          this.notification.error(
            this.notification.extractErrorMessage(error, 'Não foi possível carregar o resumo do dashboard.')
          );
        }
      });
  }

  carregarStatusDistribuicao(): void {
    this.loadingStatusTurmas.set(true);
    this.turmaService
      .listar()
      .pipe(
        catchError(() => of({ data: [] as Turma[], total: 0 })),
        finalize(() => this.loadingStatusTurmas.set(false))
      )
      .subscribe(({ data: turmas }) => {
        const amostra = turmas.slice(0, MAX_TURMAS_PAINEL);
        if (!amostra.length) {
          this.statusTurmas.set([]);
          return;
        }

        const chamadas = amostra.map((turma) =>
          forkJoin({
            turma: of(turma),
            alunos: this.turmaService.listarAlunos(turma.id).pipe(catchError(() => of({ data: [], total: 0 }))),
            distribuicoes: this.distribuicaoService
              .listar({ turmaId: turma.id })
              .pipe(catchError(() => of({ data: [] as Distribuicao[], total: 0 })))
          })
        );

        forkJoin(chamadas).subscribe((resultados) => {
          const linhas: TurmaStatusLinha[] = resultados.map(({ turma, alunos, distribuicoes }) => {
            const totalAlunos = alunos.data.length;
            const alunosAtendidos = new Set(distribuicoes.data.map((d) => d.alunoId)).size;
            const progresso = totalAlunos ? Math.round((alunosAtendidos / totalAlunos) * 100) : 0;
            const status: TurmaStatusLinha['status'] =
              progresso >= 100 ? 'completo' : progresso > 0 ? 'emAndamento' : 'pendente';

            return {
              turma,
              totalAlunos,
              livrosDistribuidos: distribuicoes.data.length,
              progresso,
              status
            };
          });
          this.statusTurmas.set(linhas);
        });
      });
  }

  carregarAtividades(): void {
    this.loadingAtividades.set(true);
    this.atividadeService
      .listar(MAX_ATIVIDADES_PAINEL)
      .pipe(finalize(() => this.loadingAtividades.set(false)))
      .subscribe((atividades) => this.atividades.set(atividades));
  }

  exportarAcervo(): void {
    this.exportando.set(true);
    this.relatorioService
      .gerar('acervo', 'pdf')
      .pipe(finalize(() => this.exportando.set(false)))
      .subscribe({
        next: (response) => {
          const nomeArquivo = filenameFromContentDisposition(
            response.headers.get('Content-Disposition'),
            'acervo.pdf'
          );
          if (response.body) {
            downloadBlob(response.body, nomeArquivo);
          }
        },
        error: (error) => {
          this.notification.error(
            this.notification.extractErrorMessage(error, 'Não foi possível gerar o relatório do acervo.')
          );
        }
      });
  }

  private montarTiles(resumo: DashboardResumo): StatTile[] {
    return [
      {
        label: 'Total de livros',
        value: resumo.totalLivros,
        icon: 'menu_book',
        colorClass: 'stat-icon-circle--primary',
        link: '/livros',
        contexto: `${resumo.totalExemplares} exemplares no acervo`
      },
      {
        label: 'Livros disponíveis',
        value: resumo.disponiveis,
        icon: 'check_circle',
        colorClass: 'stat-icon-circle--success',
        link: '/livros',
        contexto: resumo.totalExemplares ? `${Math.round((resumo.disponiveis / resumo.totalExemplares) * 100)}% do total` : undefined
      },
      {
        label: 'Em empréstimo',
        value: resumo.distribuidos,
        icon: 'assignment_turned_in',
        colorClass: 'stat-icon-circle--info',
        link: '/distribuicoes',
        contexto: resumo.totalExemplares ? `${Math.round((resumo.distribuidos / resumo.totalExemplares) * 100)}% do total` : undefined
      },
      {
        label: 'Em atraso',
        value: resumo.atrasados,
        icon: 'warning',
        colorClass: 'stat-icon-circle--warning',
        link: '/distribuicoes',
        contexto: 'Requer atenção'
      },
      {
        label: 'Perdidos / danificados',
        value: resumo.perdidos + resumo.danificados,
        icon: 'report_problem',
        colorClass: 'stat-icon-circle--danger',
        link: '/devolucoes'
      },
      {
        label: 'Turmas ativas',
        value: resumo.turmasAtivas,
        icon: 'groups',
        colorClass: 'stat-icon-circle--primary',
        link: '/turmas'
      }
    ];
  }

  statusLabel(status: TurmaStatusLinha['status']): string {
    return status === 'completo' ? 'Completo' : status === 'emAndamento' ? 'Em andamento' : 'Pendente';
  }

  statusChipClass(status: TurmaStatusLinha['status']): string {
    return status === 'completo' ? 'status-chip--success' : status === 'emAndamento' ? 'status-chip--warning' : 'status-chip--neutral';
  }

  barraCor(status: TurmaStatusLinha['status']): 'primary' | 'accent' | 'warn' {
    return status === 'completo' ? 'primary' : status === 'emAndamento' ? 'accent' : 'warn';
  }
}
