import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatPaginatorModule, PageEvent } from '@angular/material/paginator';
import { MatProgressBarModule } from '@angular/material/progress-bar';
import { MatTableModule } from '@angular/material/table';
import { MatTooltipModule } from '@angular/material/tooltip';
import { RouterLink } from '@angular/router';
import { debounceTime, finalize } from 'rxjs';
import { AuthService } from '../../../core/services/auth.service';
import { Turma } from '../../../core/models';
import { TurmaService } from '../../../core/services/turma.service';
import { DialogService } from '../../../shared/services/dialog.service';
import { NotificationService } from '../../../shared/services/notification.service';

@Component({
  selector: 'app-turmas-list',
  standalone: true,
  imports: [
    ReactiveFormsModule,
    RouterLink,
    MatButtonModule,
    MatCardModule,
    MatFormFieldModule,
    MatIconModule,
    MatInputModule,
    MatPaginatorModule,
    MatProgressBarModule,
    MatTableModule,
    MatTooltipModule
  ],
  templateUrl: './turmas-list.component.html',
  styleUrl: './turmas-list.component.scss'
})
export class TurmasListComponent implements OnInit {
  private readonly fb = inject(FormBuilder);
  private readonly turmaService = inject(TurmaService);
  private readonly dialogService = inject(DialogService);
  private readonly notification = inject(NotificationService);
  private readonly authService = inject(AuthService);

  readonly loading = signal(false);
  readonly turmas = signal<Turma[]>([]);
  readonly total = signal(0);
  readonly displayedColumns = ['nome', 'curso', 'anoLetivo', 'qtdAlunos', 'acoes'];
  readonly alunosPorTurma = signal<Record<number, number>>({});

  readonly pageIndex = signal(0);
  readonly pageSize = signal(10);

  readonly filtroForm = this.fb.nonNullable.group({
    curso: '',
    anoLetivo: null as number | null
  });

  readonly isAdmin = this.authService.isAdmin;

  readonly turmasPaginadas = computed(() => {
    const start = this.pageIndex() * this.pageSize();
    return this.turmas().slice(start, start + this.pageSize());
  });

  ngOnInit(): void {
    this.carregar();
    this.filtroForm.valueChanges.pipe(debounceTime(350)).subscribe(() => {
      this.pageIndex.set(0);
      this.carregar();
    });
  }

  carregar(): void {
    this.loading.set(true);
    const { curso, anoLetivo } = this.filtroForm.getRawValue();
    this.turmaService
      .listar({ curso: curso || undefined, anoLetivo: anoLetivo || undefined })
      .pipe(finalize(() => this.loading.set(false)))
      .subscribe({
        next: (response) => {
          this.turmas.set(response.data);
          this.total.set(response.total);
          this.carregarQtdAlunos(response.data);
        },
        error: (error) => {
          this.notification.error(this.notification.extractErrorMessage(error, 'Não foi possível carregar as turmas.'));
        }
      });
  }

  private carregarQtdAlunos(turmas: Turma[]): void {
    turmas.forEach((turma) => {
      this.turmaService.listarAlunos(turma.id).subscribe({
        next: (response) => {
          this.alunosPorTurma.update((mapa) => ({ ...mapa, [turma.id]: response.total ?? response.data.length }));
        },
        error: () => {
          /* Contagem de alunos é apenas informativa; falha silenciosa não bloqueia a listagem. */
        }
      });
    });
  }

  qtdAlunos(turmaId: number): number | null {
    return this.alunosPorTurma()[turmaId] ?? null;
  }

  onPageChange(event: PageEvent): void {
    this.pageIndex.set(event.pageIndex);
    this.pageSize.set(event.pageSize);
  }

  excluir(turma: Turma): void {
    this.dialogService.confirmDelete(`a turma "${turma.nome}"`).subscribe((confirmado) => {
      if (!confirmado) {
        return;
      }
      this.turmaService.remover(turma.id).subscribe({
        next: () => {
          this.notification.success('Turma excluída com sucesso.');
          this.carregar();
        },
        error: (error) => {
          this.notification.error(this.notification.extractErrorMessage(error, 'Não foi possível excluir a turma.'));
        }
      });
    });
  }
}
