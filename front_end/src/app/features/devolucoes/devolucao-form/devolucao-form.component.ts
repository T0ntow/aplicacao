import { DatePipe } from '@angular/common';
import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatProgressBarModule } from '@angular/material/progress-bar';
import { MatSelectModule } from '@angular/material/select';
import { finalize, forkJoin } from 'rxjs';
import { Distribuicao, EstadoFisico } from '../../../core/models';
import { DevolucaoService } from '../../../core/services/devolucao.service';
import { DistribuicaoService } from '../../../core/services/distribuicao.service';
import { NotificationService } from '../../../shared/services/notification.service';

@Component({
  selector: 'app-devolucao-form',
  standalone: true,
  imports: [
    DatePipe,
    ReactiveFormsModule,
    RouterLink,
    MatButtonModule,
    MatCardModule,
    MatCheckboxModule,
    MatFormFieldModule,
    MatIconModule,
    MatInputModule,
    MatProgressBarModule,
    MatSelectModule
  ],
  templateUrl: './devolucao-form.component.html',
  styleUrl: './devolucao-form.component.scss'
})
export class DevolucaoFormComponent implements OnInit {
  private readonly fb = inject(FormBuilder);
  private readonly distribuicaoService = inject(DistribuicaoService);
  private readonly devolucaoService = inject(DevolucaoService);
  private readonly notification = inject(NotificationService);
  private readonly router = inject(Router);

  readonly loading = signal(true);
  readonly saving = signal(false);
  readonly distribuicoesPendentes = signal<Distribuicao[]>([]);

  readonly estadosFisicos: EstadoFisico[] = ['novo', 'bom', 'regular', 'danificado'];

  readonly form = this.fb.nonNullable.group({
    distribuicaoId: [null as number | null, Validators.required],
    estadoFisicoDevolucao: ['bom' as EstadoFisico, Validators.required],
    perdido: [false],
    observacoes: ['']
  });

  readonly distribuicaoSelecionada = computed(() => {
    const id = this.form.controls.distribuicaoId.value;
    return this.distribuicoesPendentes().find((d) => d.id === id) ?? null;
  });

  ngOnInit(): void {
    this.loading.set(true);
    forkJoin([
      this.distribuicaoService.listar({ status: 'emAndamento' }),
      this.distribuicaoService.listar({ status: 'atrasado' })
    ])
      .pipe(finalize(() => this.loading.set(false)))
      .subscribe({
        next: ([emAndamento, atrasadas]) => {
          this.distribuicoesPendentes.set([...emAndamento.data, ...atrasadas.data]);
        },
        error: (error) => {
          this.notification.error(
            this.notification.extractErrorMessage(error, 'Não foi possível carregar as distribuições pendentes.')
          );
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
    this.devolucaoService
      .registrar({
        distribuicaoId: raw.distribuicaoId as number,
        estadoFisicoDevolucao: raw.estadoFisicoDevolucao,
        observacoes: raw.observacoes || undefined,
        perdido: raw.perdido || undefined
      })
      .pipe(finalize(() => this.saving.set(false)))
      .subscribe({
        next: () => {
          this.notification.success('Devolução registrada com sucesso.');
          this.router.navigate(['/devolucoes']);
        },
        error: (error) => {
          this.notification.error(
            this.notification.extractErrorMessage(error, 'Não foi possível registrar a devolução.')
          );
        }
      });
  }
}
