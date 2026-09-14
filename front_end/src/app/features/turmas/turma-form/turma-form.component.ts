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
import { AnoSerie, Curso, TurmaPayload } from '../../../core/models';
import { AnoSerieService } from '../../../core/services/ano-serie.service';
import { CursoService } from '../../../core/services/curso.service';
import { TurmaService } from '../../../core/services/turma.service';
import { NotificationService } from '../../../shared/services/notification.service';

/** Valor sentinela usado nos <mat-select> para representar a opção "outro (digitar novo)". */
const OPCAO_NOVO = -1;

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
    MatProgressBarModule,
    MatSelectModule
  ],
  templateUrl: './turma-form.component.html',
  styleUrl: './turma-form.component.scss'
})
export class TurmaFormComponent implements OnInit {
  private readonly fb = inject(FormBuilder);
  private readonly turmaService = inject(TurmaService);
  private readonly cursoService = inject(CursoService);
  private readonly anoSerieService = inject(AnoSerieService);
  private readonly notification = inject(NotificationService);
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);

  readonly OPCAO_NOVO = OPCAO_NOVO;

  readonly loading = signal(false);
  readonly saving = signal(false);
  readonly turmaId = signal<number | null>(null);
  readonly isEditMode = () => this.turmaId() !== null;

  readonly cursos = signal<Curso[]>([]);
  readonly anosSeries = signal<AnoSerie[]>([]);

  readonly form = this.fb.nonNullable.group({
    nome: ['', [Validators.required, Validators.minLength(2)]],
    cursoId: [null as number | null, Validators.required],
    cursoNovo: [''],
    anoSerieId: [null as number | null, Validators.required],
    anoSerieNovo: [''],
    anoLetivo: [new Date().getFullYear(), [Validators.required, Validators.min(2000)]]
  });

  ngOnInit(): void {
    this.cursoService.listar().subscribe((response) => this.cursos.set(response.data));
    this.anoSerieService.listar().subscribe((response) => this.anosSeries.set(response.data));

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
        next: (turma) => {
          this.form.patchValue({
            nome: turma.nome,
            cursoId: turma.cursoId,
            anoSerieId: turma.anoSerieId,
            anoLetivo: turma.anoLetivo
          });
        },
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

    const raw = this.form.getRawValue();

    if (raw.cursoId === OPCAO_NOVO && !raw.cursoNovo.trim()) {
      this.notification.error('Informe o nome do novo curso.');
      return;
    }
    if (raw.anoSerieId === OPCAO_NOVO && !raw.anoSerieNovo.trim()) {
      this.notification.error('Informe o nome do novo ano/série.');
      return;
    }

    const payload: TurmaPayload = {
      nome: raw.nome,
      anoLetivo: raw.anoLetivo,
      ...(raw.cursoId === OPCAO_NOVO ? { curso: raw.cursoNovo.trim() } : { cursoId: raw.cursoId as number }),
      ...(raw.anoSerieId === OPCAO_NOVO
        ? { anoSerie: raw.anoSerieNovo.trim() }
        : { anoSerieId: raw.anoSerieId as number })
    };

    this.saving.set(true);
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
