import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatNativeDateModule } from '@angular/material/core';
import { MatProgressBarModule } from '@angular/material/progress-bar';
import { MatSelectModule } from '@angular/material/select';
import { finalize } from 'rxjs';
import { Aluno, Exemplar, Livro, Turma } from '../../../core/models';
import { AlunoService } from '../../../core/services/aluno.service';
import { DistribuicaoService } from '../../../core/services/distribuicao.service';
import { ExemplarService } from '../../../core/services/exemplar.service';
import { LivroService } from '../../../core/services/livro.service';
import { TurmaService } from '../../../core/services/turma.service';
import { NotificationService } from '../../../shared/services/notification.service';

@Component({
  selector: 'app-distribuicao-form',
  standalone: true,
  imports: [
    ReactiveFormsModule,
    RouterLink,
    MatButtonModule,
    MatCardModule,
    MatDatepickerModule,
    MatFormFieldModule,
    MatIconModule,
    MatInputModule,
    MatNativeDateModule,
    MatProgressBarModule,
    MatSelectModule
  ],
  templateUrl: './distribuicao-form.component.html',
  styleUrl: './distribuicao-form.component.scss'
})
export class DistribuicaoFormComponent implements OnInit {
  private readonly fb = inject(FormBuilder);
  private readonly turmaService = inject(TurmaService);
  private readonly alunoService = inject(AlunoService);
  private readonly livroService = inject(LivroService);
  private readonly exemplarService = inject(ExemplarService);
  private readonly distribuicaoService = inject(DistribuicaoService);
  private readonly notification = inject(NotificationService);
  private readonly router = inject(Router);

  readonly saving = signal(false);
  readonly loadingAlunos = signal(false);
  readonly loadingExemplares = signal(false);

  readonly turmas = signal<Turma[]>([]);
  readonly alunos = signal<Aluno[]>([]);
  readonly livros = signal<Livro[]>([]);
  readonly exemplares = signal<Exemplar[]>([]);

  readonly exemplaresDisponiveis = computed(() =>
    this.exemplares().filter((exemplar) => exemplar.status === 'disponivel')
  );

  readonly form = this.fb.nonNullable.group({
    turmaId: [null as number | null],
    alunoId: [null as number | null, Validators.required],
    livroId: [null as number | null],
    exemplarId: [null as number | null, Validators.required],
    dataPrevistaDevolucao: [null as Date | null, Validators.required]
  });

  private readonly formValue = toSignal(this.form.valueChanges, { initialValue: this.form.getRawValue() });

  readonly alunoSelecionado = computed(() => {
    const alunoId = this.formValue().alunoId;
    return this.alunos().find((aluno) => aluno.id === alunoId) ?? null;
  });

  readonly exemplarSelecionado = computed(() => {
    const exemplarId = this.formValue().exemplarId;
    return this.exemplares().find((exemplar) => exemplar.id === exemplarId) ?? null;
  });

  readonly livroSelecionadoNome = computed(() => {
    const livroId = this.formValue().livroId;
    return this.livros().find((livro) => livro.id === livroId)?.titulo ?? '';
  });

  ngOnInit(): void {
    this.turmaService.listar().subscribe((response) => this.turmas.set(response.data));
    this.livroService.listar().subscribe((response) => this.livros.set(response.data));

    this.form.controls.turmaId.valueChanges.subscribe((turmaId) => {
      this.form.controls.alunoId.setValue(null);
      this.alunos.set([]);
      if (turmaId) {
        this.loadingAlunos.set(true);
        this.alunoService
          .listar({ turmaId })
          .pipe(finalize(() => this.loadingAlunos.set(false)))
          .subscribe((response) => this.alunos.set(response.data));
      }
    });

    this.form.controls.livroId.valueChanges.subscribe((livroId) => {
      this.form.controls.exemplarId.setValue(null);
      this.exemplares.set([]);
      if (livroId) {
        this.loadingExemplares.set(true);
        this.exemplarService
          .listarPorLivro(livroId)
          .pipe(finalize(() => this.loadingExemplares.set(false)))
          .subscribe((response) => this.exemplares.set(response.data));
      }
    });
  }

  submit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    const raw = this.form.getRawValue();
    const dataPrevista = raw.dataPrevistaDevolucao as Date;

    this.saving.set(true);
    this.distribuicaoService
      .criar({
        alunoId: raw.alunoId as number,
        exemplarId: raw.exemplarId as number,
        dataPrevistaDevolucao: dataPrevista.toISOString().slice(0, 10)
      })
      .pipe(finalize(() => this.saving.set(false)))
      .subscribe({
        next: () => {
          this.notification.success('Distribuição registrada com sucesso.');
          this.router.navigate(['/distribuicoes']);
        },
        error: (error) => {
          this.notification.error(
            this.notification.extractErrorMessage(error, 'Não foi possível registrar a distribuição.')
          );
        }
      });
  }
}
