import { Component, OnInit, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressBarModule } from '@angular/material/progress-bar';
import { MatSelectModule } from '@angular/material/select';
import { catchError, finalize, forkJoin, of } from 'rxjs';
import { Aluno, Distribuicao, StatusDistribuicao, Turma } from '../../core/models';
import {
  FormatoRelatorio,
  RelatorioService,
  TipoRelatorio
} from '../../core/services/relatorio.service';
import { TurmaService } from '../../core/services/turma.service';
import { AlunoService } from '../../core/services/aluno.service';
import { DistribuicaoService } from '../../core/services/distribuicao.service';
import { NotificationService } from '../../shared/services/notification.service';
import { downloadBlob, filenameFromContentDisposition } from '../../shared/utils/download.util';
import { DonutChartComponent } from '../../shared/components/donut-chart/donut-chart.component';

interface CursoFatia {
  curso: string;
  total: number;
}

interface TipoRelatorioOption {
  value: TipoRelatorio;
  label: string;
  icon: string;
  descricao: string;
}

@Component({
  selector: 'app-relatorios',
  standalone: true,
  imports: [
    ReactiveFormsModule,
    MatButtonModule,
    MatCardModule,
    MatFormFieldModule,
    MatIconModule,
    MatProgressBarModule,
    MatSelectModule,
    DonutChartComponent
  ],
  templateUrl: './relatorios.component.html',
  styleUrl: './relatorios.component.scss'
})
export class RelatoriosComponent implements OnInit {
  private readonly fb = inject(FormBuilder);
  private readonly relatorioService = inject(RelatorioService);
  private readonly turmaService = inject(TurmaService);
  private readonly alunoService = inject(AlunoService);
  private readonly distribuicaoService = inject(DistribuicaoService);
  private readonly notification = inject(NotificationService);

  readonly gerando = signal(false);
  readonly turmas = signal<Turma[]>([]);

  readonly loadingGrafico = signal(true);
  readonly cursoFatias = signal<CursoFatia[]>([]);
  readonly totalEmprestimos = signal(0);

  readonly tipos: TipoRelatorioOption[] = [
    { value: 'acervo', label: 'Acervo', icon: 'menu_book', descricao: 'Relação completa de livros e exemplares.' },
    {
      value: 'distribuicoes',
      label: 'Distribuições',
      icon: 'assignment_turned_in',
      descricao: 'Empréstimos realizados, filtráveis por turma e status.'
    },
    { value: 'atrasos', label: 'Atrasos', icon: 'schedule', descricao: 'Distribuições em atraso de devolução.' }
  ];

  readonly statusOptions: StatusDistribuicao[] = ['emAndamento', 'devolvido', 'atrasado'];

  readonly form = this.fb.nonNullable.group({
    tipo: 'acervo' as TipoRelatorio,
    formato: 'pdf' as FormatoRelatorio,
    turmaId: null as number | null,
    status: null as StatusDistribuicao | null
  });

  ngOnInit(): void {
    this.turmaService.listar().subscribe((response) => this.turmas.set(response.data));
    this.carregarDistribuicaoPorCurso();
  }

  /**
   * Agrega, no cliente, as distribuições reais por curso: busca turmas (com curso), alunos
   * (com turmaId) e distribuições já existentes, e conta quantas distribuições pertencem
   * a cada curso via aluno -> turma -> curso. Nenhum dado fictício é usado e nenhum
   * endpoint novo é criado.
   */
  private carregarDistribuicaoPorCurso(): void {
    this.loadingGrafico.set(true);
    forkJoin({
      turmas: this.turmaService.listar().pipe(catchError(() => of({ data: [] as Turma[], total: 0 }))),
      alunos: this.alunoService.listar().pipe(catchError(() => of({ data: [] as Aluno[], total: 0 }))),
      distribuicoes: this.distribuicaoService.listar().pipe(catchError(() => of({ data: [] as Distribuicao[], total: 0 })))
    })
      .pipe(finalize(() => this.loadingGrafico.set(false)))
      .subscribe(({ turmas, alunos, distribuicoes }) => {
        const cursoPorTurma = new Map<number, string>();
        turmas.data.forEach((turma) => cursoPorTurma.set(turma.id, turma.curso?.nome ?? 'Sem curso'));

        const turmaPorAluno = new Map<number, number>();
        alunos.data.forEach((aluno) => turmaPorAluno.set(aluno.id, aluno.turmaId));

        const contagemPorCurso = new Map<string, number>();
        for (const distribuicao of distribuicoes.data) {
          const turmaId = distribuicao.aluno?.turmaId ?? turmaPorAluno.get(distribuicao.alunoId);
          const curso = (turmaId !== undefined ? cursoPorTurma.get(turmaId) : undefined) ?? 'Outros';
          contagemPorCurso.set(curso, (contagemPorCurso.get(curso) ?? 0) + 1);
        }

        const fatias = Array.from(contagemPorCurso.entries())
          .map(([curso, total]) => ({ curso, total }))
          .sort((a, b) => b.total - a.total);

        this.cursoFatias.set(fatias);
        this.totalEmprestimos.set(distribuicoes.data.length);
      });
  }

  get cursoLabels(): string[] {
    return this.cursoFatias().map((f) => f.curso);
  }

  get cursoData(): number[] {
    return this.cursoFatias().map((f) => f.total);
  }

  get mostrarFiltrosDistribuicao(): boolean {
    return this.form.controls.tipo.value === 'distribuicoes';
  }

  gerar(): void {
    const { tipo, formato, turmaId, status } = this.form.getRawValue();

    this.gerando.set(true);
    this.relatorioService
      .gerar(tipo, formato, {
        turmaId: tipo === 'distribuicoes' ? turmaId || undefined : undefined,
        status: tipo === 'distribuicoes' ? status || undefined : undefined
      })
      .pipe(finalize(() => this.gerando.set(false)))
      .subscribe({
        next: (response) => {
          const contentDisposition = response.headers.get('Content-Disposition');
          const fallback = `relatorio-${tipo}.${formato}`;
          const filename = filenameFromContentDisposition(contentDisposition, fallback);
          if (response.body) {
            downloadBlob(response.body, filename);
            this.notification.success('Relatório gerado com sucesso.');
          }
        },
        error: (error) => {
          this.notification.error(this.notification.extractErrorMessage(error, 'Não foi possível gerar o relatório.'));
        }
      });
  }
}
