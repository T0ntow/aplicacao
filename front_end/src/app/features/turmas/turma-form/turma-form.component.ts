import { Component, OnInit, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatProgressBarModule } from '@angular/material/progress-bar';
import { finalize } from 'rxjs';
import { TurmaService } from '../../../core/services/turma.service';
import { NotificationService } from '../../../shared/services/notification.service';

@Component({
  selector: 'app-turma-form',
  standalone: true,
  imports: [
    ReactiveFormsModule,
    RouterLink,
    MatButtonModule,
    MatCardModule,
    MatFormFieldModule,
    MatIconModule,
    MatInputModule,
    MatProgressBarModule
  ],
  templateUrl: './turma-form.component.html',
  styleUrl: './turma-form.component.scss'
})
export class TurmaFormComponent implements OnInit {
  private readonly fb = inject(FormBuilder);
  private readonly turmaService = inject(TurmaService);
  private readonly notification = inject(NotificationService);
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);

  readonly loading = signal(false);
  readonly saving = signal(false);
  readonly turmaId = signal<number | null>(null);
  readonly isEditMode = () => this.turmaId() !== null;

  readonly form = this.fb.nonNullable.group({
    nome: ['', [Validators.required, Validators.minLength(2)]],
    curso: ['', Validators.required],
    anoLetivo: [new Date().getFullYear(), [Validators.required, Validators.min(2000)]]
  });

  ngOnInit(): void {
    const idParam = this.route.snapshot.paramMap.get('id');
    if (idParam) {
      const id = Number(idParam);
      this.turmaId.set(id);
      this.carregar(id);
    }
  }

  private carregar(id: number): void {
    this.loading.set(true);
    this.turmaService
      .obter(id)
      .pipe(finalize(() => this.loading.set(false)))
      .subscribe({
        next: (turma) => this.form.patchValue(turma),
        error: (error) => {
          this.notification.error(this.notification.extractErrorMessage(error, 'Não foi possível carregar a turma.'));
        }
      });
  }

  submit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    this.saving.set(true);
    const payload = this.form.getRawValue();
    const id = this.turmaId();
    const request = id ? this.turmaService.atualizar(id, payload) : this.turmaService.criar(payload);

    request.pipe(finalize(() => this.saving.set(false))).subscribe({
      next: () => {
        this.notification.success(id ? 'Turma atualizada com sucesso.' : 'Turma cadastrada com sucesso.');
        this.router.navigate(['/turmas']);
      },
      error: (error) => {
        this.notification.error(this.notification.extractErrorMessage(error, 'Não foi possível salvar a turma.'));
      }
    });
  }
}
