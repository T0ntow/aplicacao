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
import { AnoSerieService } from '../../../core/services/ano-serie.service';
import { NotificationService } from '../../../shared/services/notification.service';

@Component({
  selector: 'app-ano-serie-form',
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
  templateUrl: './ano-serie-form.component.html',
  styleUrl: './ano-serie-form.component.scss'
})
export class AnoSerieFormComponent implements OnInit {
  private readonly fb = inject(FormBuilder);
  private readonly anoSerieService = inject(AnoSerieService);
  private readonly notification = inject(NotificationService);
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);

  readonly loading = signal(false);
  readonly saving = signal(false);
  readonly anoSerieId = signal<number | null>(null);
  readonly isEditMode = () => this.anoSerieId() !== null;

  readonly form = this.fb.nonNullable.group({
    nome: ['', [Validators.required, Validators.minLength(2)]],
    ordem: [0, [Validators.required, Validators.min(0)]]
  });

  ngOnInit(): void {
    const idParam = this.route.snapshot.paramMap.get('id');
    if (idParam) {
      const id = Number(idParam);
      this.anoSerieId.set(id);
      this.loading.set(true);
      this.anoSerieService
        .obter(id)
        .pipe(finalize(() => this.loading.set(false)))
        .subscribe({
          next: (anoSerie) => this.form.patchValue(anoSerie),
          error: (error) => {
            this.notification.error(
              this.notification.extractErrorMessage(error, 'Não foi possível carregar o ano/série.')
            );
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
    const id = this.anoSerieId();
    const request = id ? this.anoSerieService.atualizar(id, payload) : this.anoSerieService.criar(payload);

    request.pipe(finalize(() => this.saving.set(false))).subscribe({
      next: () => {
        this.notification.success(id ? 'Ano/Série atualizado com sucesso.' : 'Ano/Série cadastrado com sucesso.');
        this.router.navigate(['/anos-series']);
      },
      error: (error) => {
        this.notification.error(this.notification.extractErrorMessage(error, 'Não foi possível salvar o ano/série.'));
      }
    });
  }
}
