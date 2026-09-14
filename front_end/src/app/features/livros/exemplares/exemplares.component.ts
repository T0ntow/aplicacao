import { Component, OnInit, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatProgressBarModule } from '@angular/material/progress-bar';
import { MatSelectModule } from '@angular/material/select';
import { MatTableModule } from '@angular/material/table';
import { MatTooltipModule } from '@angular/material/tooltip';
import { finalize } from 'rxjs';
import { AuthService } from '../../../core/services/auth.service';
import { EstadoFisico, Exemplar, Livro, StatusExemplar } from '../../../core/models';
import { ExemplarService } from '../../../core/services/exemplar.service';
import { LivroService } from '../../../core/services/livro.service';
import { DialogService } from '../../../shared/services/dialog.service';
import { NotificationService } from '../../../shared/services/notification.service';

@Component({
  selector: 'app-exemplares',
  standalone: true,
  imports: [
    ReactiveFormsModule,
    RouterLink,
    MatButtonModule,
    MatCardModule,
    MatFormFieldModule,
    MatIconModule,
    MatInputModule,
    MatProgressBarModule,
    MatSelectModule,
    MatTableModule,
    MatTooltipModule
  ],
  templateUrl: './exemplares.component.html',
  styleUrl: './exemplares.component.scss'
})
export class ExemplaresComponent implements OnInit {
  private readonly fb = inject(FormBuilder);
  private readonly livroService = inject(LivroService);
  private readonly exemplarService = inject(ExemplarService);
  private readonly dialogService = inject(DialogService);
  private readonly notification = inject(NotificationService);
  private readonly authService = inject(AuthService);
  private readonly route = inject(ActivatedRoute);

  readonly loading = signal(false);
  readonly saving = signal(false);
  readonly livro = signal<Livro | null>(null);
  readonly exemplares = signal<Exemplar[]>([]);
  readonly displayedColumns = ['codigoPatrimonial', 'estadoFisico', 'status', 'acoes'];

  readonly estadosFisicos: EstadoFisico[] = ['novo', 'bom', 'regular', 'danificado'];
  readonly statusOptions: StatusExemplar[] = ['disponivel', 'distribuido', 'perdido', 'baixado'];

  readonly isAdmin = this.authService.isAdmin;
  private livroId!: number;

  readonly form = this.fb.nonNullable.group({
    codigoPatrimonial: ['', Validators.required],
    estadoFisico: ['novo' as EstadoFisico, Validators.required]
  });

  ngOnInit(): void {
    this.livroId = Number(this.route.snapshot.paramMap.get('id'));
    this.livroService.obter(this.livroId).subscribe((livro) => this.livro.set(livro));
    this.carregar();
  }

  carregar(): void {
    this.loading.set(true);
    this.exemplarService
      .listarPorLivro(this.livroId)
      .pipe(finalize(() => this.loading.set(false)))
      .subscribe({
        next: (response) => this.exemplares.set(response.data),
        error: (error) => {
          this.notification.error(this.notification.extractErrorMessage(error, 'Não foi possível carregar os exemplares.'));
        }
      });
  }

  adicionar(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    this.saving.set(true);
    this.exemplarService
      .criar(this.livroId, this.form.getRawValue())
      .pipe(finalize(() => this.saving.set(false)))
      .subscribe({
        next: () => {
          this.notification.success('Exemplar cadastrado com sucesso.');
          this.form.reset({ codigoPatrimonial: '', estadoFisico: 'novo' });
          this.carregar();
        },
        error: (error) => {
          this.notification.error(this.notification.extractErrorMessage(error, 'Não foi possível cadastrar o exemplar.'));
        }
      });
  }

  atualizarEstado(exemplar: Exemplar, estadoFisico: EstadoFisico): void {
    this.exemplarService.atualizar(exemplar.id, { estadoFisico }).subscribe({
      next: () => {
        this.notification.success('Estado físico atualizado.');
        this.carregar();
      },
      error: (error) => {
        this.notification.error(this.notification.extractErrorMessage(error, 'Não foi possível atualizar o exemplar.'));
      }
    });
  }

  atualizarStatus(exemplar: Exemplar, status: StatusExemplar): void {
    this.exemplarService.atualizar(exemplar.id, { status }).subscribe({
      next: () => {
        this.notification.success('Status atualizado.');
        this.carregar();
      },
      error: (error) => {
        this.notification.error(this.notification.extractErrorMessage(error, 'Não foi possível atualizar o exemplar.'));
      }
    });
  }

  excluir(exemplar: Exemplar): void {
    this.dialogService.confirmDelete(`o exemplar "${exemplar.codigoPatrimonial}"`).subscribe((confirmado) => {
      if (!confirmado) {
        return;
      }
      this.exemplarService.remover(exemplar.id).subscribe({
        next: () => {
          this.notification.success('Exemplar excluído com sucesso.');
          this.carregar();
        },
        error: (error) => {
          this.notification.error(this.notification.extractErrorMessage(error, 'Não foi possível excluir o exemplar.'));
        }
      });
    });
  }
}
