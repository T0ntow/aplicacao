import { DatePipe } from '@angular/common';
import { Component, OnInit, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatChipsModule } from '@angular/material/chips';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatMenuModule } from '@angular/material/menu';
import { MatProgressBarModule } from '@angular/material/progress-bar';
import { MatSelectModule } from '@angular/material/select';
import { MatTableModule } from '@angular/material/table';
import { MatTooltipModule } from '@angular/material/tooltip';
import { RouterLink } from '@angular/router';
import { debounceTime, finalize } from 'rxjs';
import { AuthService } from '../../../core/services/auth.service';
import { Distribuicao, StatusDistribuicao, Turma } from '../../../core/models';
import { DistribuicaoService } from '../../../core/services/distribuicao.service';
import { TurmaService } from '../../../core/services/turma.service';
import { DialogService } from '../../../shared/services/dialog.service';
import { NotificationService } from '../../../shared/services/notification.service';
import { corAvatarClasse, obterIniciais } from '../../../shared/utils/avatar.util';

@Component({
  selector: 'app-distribuicoes-list',
  standalone: true,
  imports: [
    DatePipe,
    ReactiveFormsModule,
    RouterLink,
    MatButtonModule,
    MatCardModule,
    MatChipsModule,
    MatFormFieldModule,
    MatIconModule,
    MatInputModule,
    MatMenuModule,
    MatProgressBarModule,
    MatSelectModule,
    MatTableModule,
    MatTooltipModule
  ],
  templateUrl: './distribuicoes-list.component.html',
  styleUrl: './distribuicoes-list.component.scss'
})
export class DistribuicoesListComponent implements OnInit {
  private readonly fb = inject(FormBuilder);
  private readonly distribuicaoService = inject(DistribuicaoService);
  private readonly turmaService = inject(TurmaService);
  private readonly dialogService = inject(DialogService);
  private readonly notification = inject(NotificationService);
  private readonly authService = inject(AuthService);

  readonly loading = signal(false);
  readonly distribuicoes = signal<Distribuicao[]>([]);
  readonly turmas = signal<Turma[]>([]);
  readonly displayedColumns = ['aluno', 'exemplar', 'dataDistribuicao', 'dataPrevistaDevolucao', 'status', 'acoes'];

  readonly statusOptions: StatusDistribuicao[] = ['emAndamento', 'devolvido', 'atrasado'];

  readonly filtroForm = this.fb.nonNullable.group({
    turmaId: null as number | null,
    status: null as StatusDistribuicao | null
  });

  readonly isAdmin = this.authService.isAdmin;

  readonly iniciais = obterIniciais;
  readonly corAvatar = corAvatarClasse;

  ngOnInit(): void {
    this.turmaService.listar().subscribe((response) => this.turmas.set(response.data));
    this.carregar();
    this.filtroForm.valueChanges.pipe(debounceTime(300)).subscribe(() => this.carregar());
  }

  carregar(): void {
    this.loading.set(true);
    const { turmaId, status } = this.filtroForm.getRawValue();
    this.distribuicaoService
      .listar({ turmaId: turmaId || undefined, status: status || undefined })
      .pipe(finalize(() => this.loading.set(false)))
      .subscribe({
        next: (response) => this.distribuicoes.set(response.data),
        error: (error) => {
          this.notification.error(
            this.notification.extractErrorMessage(error, 'Não foi possível carregar as distribuições.')
          );
        }
      });
  }

  cancelar(distribuicao: Distribuicao): void {
    this.dialogService
      .confirm({
        titulo: 'Cancelar distribuição',
        mensagem: 'Deseja realmente cancelar esta distribuição? Esta ação não pode ser desfeita.',
        textoConfirmar: 'Cancelar distribuição',
        destrutivo: true
      })
      .subscribe((confirmado) => {
        if (!confirmado) {
          return;
        }
        this.distribuicaoService.cancelar(distribuicao.id).subscribe({
          next: () => {
            this.notification.success('Distribuição cancelada.');
            this.carregar();
          },
          error: (error) => {
            this.notification.error(
              this.notification.extractErrorMessage(error, 'Não foi possível cancelar a distribuição.')
            );
          }
        });
      });
  }
}
