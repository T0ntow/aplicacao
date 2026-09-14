import { Component, OnInit, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressBarModule } from '@angular/material/progress-bar';
import { MatSelectModule } from '@angular/material/select';
import { finalize } from 'rxjs';
import { StatusDistribuicao, Turma } from '../../core/models';
import {
  FormatoRelatorio,
  RelatorioService,
  TipoRelatorio
} from '../../core/services/relatorio.service';
import { TurmaService } from '../../core/services/turma.service';
import { NotificationService } from '../../shared/services/notification.service';
import { downloadBlob, filenameFromContentDisposition } from '../../shared/utils/download.util';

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
    MatSelectModule
  ],
  templateUrl: './relatorios.component.html',
  styleUrl: './relatorios.component.scss'
})
export class RelatoriosComponent implements OnInit {
  private readonly fb = inject(FormBuilder);
  private readonly relatorioService = inject(RelatorioService);
  private readonly turmaService = inject(TurmaService);
  private readonly notification = inject(NotificationService);

  readonly gerando = signal(false);
  readonly turmas = signal<Turma[]>([]);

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
