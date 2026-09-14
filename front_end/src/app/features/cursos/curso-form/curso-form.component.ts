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
import { CursoService } from '../../../core/services/curso.service';
import { NotificationService } from '../../../shared/services/notification.service';

@Component({
  selector: 'app-curso-form',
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
  templateUrl: './curso-form.component.html',
  styleUrl: './curso-form.component.scss'
})
export class CursoFormComponent implements OnInit {
  private readonly fb = inject(FormBuilder);
  private readonly cursoService = inject(CursoService);
  private readonly notification = inject(NotificationService);
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);

  readonly loading = signal(false);
  readonly saving = signal(false);
  readonly cursoId = signal<number | null>(null);
  readonly isEditMode = () => this.cursoId() !== null;

  readonly form = this.fb.nonNullable.group({
    nome: ['', [Validators.required, Validators.minLength(2)]]
  });

  ngOnInit(): void {
    const idParam = this.route.snapshot.paramMap.get('id');
    if (idParam) {
      const id = Number(idParam);
      this.cursoId.set(id);
      this.loading.set(true);
      this.cursoService
        .obter(id)
        .pipe(finalize(() => this.loading.set(false)))
        .subscribe({
          next: (curso) => this.form.patchValue(curso),
          error: (error) => {
            this.notification.error(this.notification.extractErrorMessage(error, 'Não foi possível carregar o curso.'));
          }
        });
    }
  }

  submit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    this.saving.set(true);
    const payload = this.form.getRawValue();
    const id = this.cursoId();
    const request = id ? this.cursoService.atualizar(id, payload) : this.cursoService.criar(payload);

    request.pipe(finalize(() => this.saving.set(false))).subscribe({
      next: () => {
        this.notification.success(id ? 'Curso atualizado com sucesso.' : 'Curso cadastrado com sucesso.');
        this.router.navigate(['/cursos']);
      },
      error: (error) => {
        this.notification.error(this.notification.extractErrorMessage(error, 'Não foi possível salvar o curso.'));
      }
    });
  }
}
