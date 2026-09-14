import { JsonPipe } from '@angular/common';
import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatChipsModule } from '@angular/material/chips';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatListModule } from '@angular/material/list';
import { MatNativeDateModule } from '@angular/material/core';
import { MatProgressBarModule } from '@angular/material/progress-bar';
import { MatSelectModule } from '@angular/material/select';
import { finalize } from 'rxjs';
import { DistribuicaoKitResultado, Livro, Turma } from '../../../core/models';
import { DistribuicaoService } from '../../../core/services/distribuicao.service';
import { LivroService } from '../../../core/services/livro.service';
import { TurmaService } from '../../../core/services/turma.service';
import { NotificationService } from '../../../shared/services/notification.service';

@Component({
  selector: 'app-distribuicao-kit',
  standalone: true,
  imports: [
    JsonPipe,
    ReactiveFormsModule,
    RouterLink,
    MatButtonModule,
    MatCardModule,
    MatChipsModule,
    MatDatepickerModule,
    MatFormFieldModule,
    MatIconModule,
    MatInputModule,
    MatListModule,
    MatNativeDateModule,
    MatProgressBarModule,
    MatSelectModule
  ],
  templateUrl: './distribuicao-kit.component.html',
  styleUrl: './distribuicao-kit.component.scss'
})
export class DistribuicaoKitComponent implements OnInit {
  private readonly fb = inject(FormBuilder);
  private readonly turmaService = inject(TurmaService);
  private readonly livroService = inject(LivroService);
  private readonly distribuicaoService = inject(DistribuicaoService);
  private readonly notification = inject(NotificationService);

  readonly saving = signal(false);
  readonly turmas = signal<Turma[]>([]);
  readonly livros = signal<Livro[]>([]);
  readonly resultado = signal<DistribuicaoKitResultado | null>(null);

  readonly form = this.fb.nonNullable.group({
    turmaId: [null as number | null, Validators.required],
    livroIds: [[] as number[], [Validators.required, Validators.minLength(1)]],
    dataPrevistaDevolucao: [null as Date | null, Validators.required]
  });

  private readonly formValue = toSignal(this.form.valueChanges, { initialValue: this.form.getRawValue() });

  readonly turmaSelecionada = computed(() => {
    const turmaId = this.formValue().turmaId;
    return this.turmas().find((turma) => turma.id === turmaId) ?? null;
  });

  readonly livrosSelecionados = computed(() => {
    const ids = this.formValue().livroIds ?? [];
    return this.livros().filter((livro) => ids.includes(livro.id));
  });

  ngOnInit(): void {
    this.turmaService.listar().subscribe((response) => this.turmas.set(response.data));
    this.livroService.listar().subscribe((response) => this.livros.set(response.data));
  }

  removerLivro(livroId: number): void {
    const atuais = this.form.controls.livroIds.value;
    this.form.controls.livroIds.setValue(atuais.filter((id) => id !== livroId));
  }

  submit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    const raw = this.form.getRawValue();
    const dataPrevista = raw.dataPrevistaDevolucao as Date;

    this.saving.set(true);
    this.resultado.set(null);
    this.distribuicaoService
      .criarKit({
        turmaId: raw.turmaId as number,
        livroIds: raw.livroIds,
        dataPrevistaDevolucao: dataPrevista.toISOString().slice(0, 10)
      })
      .pipe(finalize(() => this.saving.set(false)))
      .subscribe({
        next: (resultado) => {
          this.resultado.set(resultado);
          this.notification.success('Distribuição em lote processada.');
        },
        error: (error) => {
          this.notification.error(
            this.notification.extractErrorMessage(error, 'Não foi possível processar a distribuição em lote.')
          );
        }
      });
  }
}
