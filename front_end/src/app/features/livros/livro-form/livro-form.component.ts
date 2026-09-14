import { Component, OnInit, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatProgressBarModule } from '@angular/material/progress-bar';
import { MatSelectModule } from '@angular/material/select';
import { finalize } from 'rxjs';
import { AnoSerie } from '../../../core/models';
import { AnoSerieService } from '../../../core/services/ano-serie.service';
import { LivroService } from '../../../core/services/livro.service';
import { NotificationService } from '../../../shared/services/notification.service';

@Component({
  selector: 'app-livro-form',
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
    MatSelectModule
  ],
  templateUrl: './livro-form.component.html',
  styleUrl: './livro-form.component.scss'
})
export class LivroFormComponent implements OnInit {
  private readonly fb = inject(FormBuilder);
  private readonly livroService = inject(LivroService);
  private readonly anoSerieService = inject(AnoSerieService);
  private readonly notification = inject(NotificationService);
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);

  readonly loading = signal(false);
  readonly saving = signal(false);
  readonly livroId = signal<number | null>(null);
  readonly anosSeries = signal<AnoSerie[]>([]);
  readonly isEditMode = () => this.livroId() !== null;

  readonly form = this.fb.nonNullable.group({
    titulo: ['', Validators.required],
    autor: ['', Validators.required],
    disciplina: ['', Validators.required],
    editora: ['', Validators.required],
    anoEdicao: [new Date().getFullYear(), [Validators.required, Validators.min(1900)]],
    quantidadeTotal: [0, [Validators.required, Validators.min(0)]],
    anoSerieId: [null as number | null]
  });

  ngOnInit(): void {
    this.anoSerieService.listar().subscribe((response) => this.anosSeries.set(response.data));

    const idParam = this.route.snapshot.paramMap.get('id');
    if (idParam) {
      const id = Number(idParam);
      this.livroId.set(id);
      this.carregar(id);
    }
  }

  private carregar(id: number): void {
    this.loading.set(true);
    this.livroService
      .obter(id)
      .pipe(finalize(() => this.loading.set(false)))
      .subscribe({
        next: (livro) => this.form.patchValue({ ...livro, anoSerieId: livro.anoSerieId ?? null }),
        error: (error) => {
          this.notification.error(this.notification.extractErrorMessage(error, 'Não foi possível carregar o livro.'));
        }
      });
  }

  submit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    this.saving.set(true);
    const raw = this.form.getRawValue();
    const payload = { ...raw, anoSerieId: raw.anoSerieId ?? null };
    const id = this.livroId();
    const request = id ? this.livroService.atualizar(id, payload) : this.livroService.criar(payload);

    request.pipe(finalize(() => this.saving.set(false))).subscribe({
      next: () => {
        this.notification.success(id ? 'Livro atualizado com sucesso.' : 'Livro cadastrado com sucesso.');
        this.router.navigate(['/livros']);
      },
      error: (error) => {
        this.notification.error(this.notification.extractErrorMessage(error, 'Não foi possível salvar o livro.'));
      }
    });
  }
}
