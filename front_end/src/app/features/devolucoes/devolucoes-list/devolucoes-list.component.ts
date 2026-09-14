import { DatePipe } from '@angular/common';
import { Component, OnInit, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatChipsModule } from '@angular/material/chips';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatProgressBarModule } from '@angular/material/progress-bar';
import { MatSelectModule } from '@angular/material/select';
import { MatTableModule } from '@angular/material/table';
import { RouterLink } from '@angular/router';
import { debounceTime, finalize } from 'rxjs';
import { Devolucao, Turma } from '../../../core/models';
import { DevolucaoService } from '../../../core/services/devolucao.service';
import { TurmaService } from '../../../core/services/turma.service';
import { NotificationService } from '../../../shared/services/notification.service';

@Component({
  selector: 'app-devolucoes-list',
  standalone: true,
  imports: [
    DatePipe,
    ReactiveFormsModule,
    RouterLink,
    MatButtonModule,
    MatCardModule,
    MatChipsModule,
    MatFormFieldModule,
    MatIconModule,
    MatInputModule,
    MatProgressBarModule,
    MatSelectModule,
    MatTableModule
  ],
  templateUrl: './devolucoes-list.component.html',
  styleUrl: './devolucoes-list.component.scss'
})
export class DevolucoesListComponent implements OnInit {
  private readonly fb = inject(FormBuilder);
  private readonly devolucaoService = inject(DevolucaoService);
  private readonly turmaService = inject(TurmaService);
  private readonly notification = inject(NotificationService);

  readonly loading = signal(false);
  readonly devolucoes = signal<Devolucao[]>([]);
  readonly turmas = signal<Turma[]>([]);
  readonly displayedColumns = ['distribuicao', 'dataDevolucao', 'estadoFisicoDevolucao', 'atrasada', 'observacoes'];

  readonly filtroForm = this.fb.nonNullable.group({
    turmaId: null as number | null,
    atrasada: null as boolean | null
  });

  ngOnInit(): void {
    this.turmaService.listar().subscribe((response) => this.turmas.set(response.data));
    this.carregar();
    this.filtroForm.valueChanges.pipe(debounceTime(300)).subscribe(() => this.carregar());
  }

  carregar(): void {
    this.loading.set(true);
    const { turmaId, atrasada } = this.filtroForm.getRawValue();
    this.devolucaoService
      .listar({ turmaId: turmaId || undefined, atrasada: atrasada ?? undefined })
      .pipe(finalize(() => this.loading.set(false)))
      .subscribe({
        next: (response) => this.devolucoes.set(response.data),
        error: (error) => {
          this.notification.error(this.notification.extractErrorMessage(error, 'Não foi possível carregar as devoluções.'));
        }
      });
  }
}
