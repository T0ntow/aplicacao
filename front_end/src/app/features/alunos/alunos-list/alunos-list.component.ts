import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatMenuModule } from '@angular/material/menu';
import { MatPaginatorModule, PageEvent } from '@angular/material/paginator';
import { MatProgressBarModule } from '@angular/material/progress-bar';
import { MatSelectModule } from '@angular/material/select';
import { MatTableModule } from '@angular/material/table';
import { MatTooltipModule } from '@angular/material/tooltip';
import { RouterLink } from '@angular/router';
import { debounceTime, finalize } from 'rxjs';
import { AuthService } from '../../../core/services/auth.service';
import { Aluno, Turma } from '../../../core/models';
import { AlunoService } from '../../../core/services/aluno.service';
import { TurmaService } from '../../../core/services/turma.service';
import { DialogService } from '../../../shared/services/dialog.service';
import { NotificationService } from '../../../shared/services/notification.service';
import { corAvatarClasse, obterIniciais } from '../../../shared/utils/avatar.util';

@Component({
  selector: 'app-alunos-list',
  standalone: true,
  imports: [
    ReactiveFormsModule,
    RouterLink,
    MatButtonModule,
    MatCardModule,
    MatFormFieldModule,
    MatIconModule,
    MatInputModule,
    MatMenuModule,
    MatPaginatorModule,
    MatProgressBarModule,
    MatSelectModule,
    MatTableModule,
    MatTooltipModule
  ],
  templateUrl: './alunos-list.component.html',
  styleUrl: './alunos-list.component.scss'
})
export class AlunosListComponent implements OnInit {
  private readonly fb = inject(FormBuilder);
  private readonly alunoService = inject(AlunoService);
  private readonly turmaService = inject(TurmaService);
  private readonly dialogService = inject(DialogService);
  private readonly notification = inject(NotificationService);
  private readonly authService = inject(AuthService);

  readonly loading = signal(false);
  readonly alunos = signal<Aluno[]>([]);
  readonly turmas = signal<Turma[]>([]);
  readonly displayedColumns = ['matricula', 'nome', 'turma', 'acoes'];

  readonly pageIndex = signal(0);
  readonly pageSize = signal(10);

  readonly filtroForm = this.fb.nonNullable.group({
    nome: '',
    turmaId: null as number | null
  });

  readonly isAdmin = this.authService.isAdmin;

  readonly alunosPaginados = computed(() => {
    const start = this.pageIndex() * this.pageSize();
    return this.alunos().slice(start, start + this.pageSize());
  });

  ngOnInit(): void {
    this.turmaService.listar().subscribe((response) => this.turmas.set(response.data));
    this.carregar();
    this.filtroForm.valueChanges.pipe(debounceTime(350)).subscribe(() => {
      this.pageIndex.set(0);
      this.carregar();
    });
  }

  onPageChange(event: PageEvent): void {
    this.pageIndex.set(event.pageIndex);
    this.pageSize.set(event.pageSize);
  }

  carregar(): void {
    this.loading.set(true);
    const { nome, turmaId } = this.filtroForm.getRawValue();
    this.alunoService
      .listar({ nome: nome || undefined, turmaId: turmaId || undefined })
      .pipe(finalize(() => this.loading.set(false)))
      .subscribe({
        next: (response) => this.alunos.set(response.data),
        error: (error) => {
          this.notification.error(this.notification.extractErrorMessage(error, 'Não foi possível carregar os alunos.'));
        }
      });
  }

  nomeTurma(turmaId: number): string {
    return this.turmas().find((t) => t.id === turmaId)?.nome ?? '—';
  }

  readonly iniciais = obterIniciais;
  readonly corAvatar = corAvatarClasse;

  excluir(aluno: Aluno): void {
    this.dialogService.confirmDelete(`o aluno "${aluno.nome}"`).subscribe((confirmado) => {
      if (!confirmado) {
        return;
      }
      this.alunoService.remover(aluno.id).subscribe({
        next: () => {
          this.notification.success('Aluno excluído com sucesso.');
          this.carregar();
        },
        error: (error) => {
          this.notification.error(this.notification.extractErrorMessage(error, 'Não foi possível excluir o aluno.'));
        }
      });
    });
  }
}
