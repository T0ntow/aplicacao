import { DatePipe } from '@angular/common';
import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressBarModule } from '@angular/material/progress-bar';
import { MatTooltipModule } from '@angular/material/tooltip';
import { finalize } from 'rxjs';
import { Aluno, Emprestimo, LivroPrevisto } from '../../../core/models';
import { AlunoService } from '../../../core/services/aluno.service';
import { EmprestimoService } from '../../../core/services/emprestimo.service';
import { NotificationService } from '../../../shared/services/notification.service';
import { uploadUrl } from '../../../shared/utils/upload-url.util';

@Component({
  selector: 'app-perfil-aluno',
  standalone: true,
  imports: [DatePipe, RouterLink, MatButtonModule, MatIconModule, MatProgressBarModule, MatTooltipModule],
  templateUrl: './perfil.component.html',
  styleUrl: './perfil.component.scss'
})
export class PerfilAlunoComponent implements OnInit {
  private readonly alunoService = inject(AlunoService);
  private readonly emprestimoService = inject(EmprestimoService);
  private readonly notification = inject(NotificationService);
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);

  readonly loading = signal(false);
  readonly enviandoFoto = signal(false);
  readonly aluno = signal<Aluno | null>(null);
  readonly livrosPrevistos = signal<LivroPrevisto[]>([]);
  readonly alunoId = signal<number | null>(null);

  readonly emprestimos = signal<Emprestimo[]>([]);
  readonly emprestimoExpandidoId = signal<number | null>(null);

  readonly fotoUrl = computed(() => uploadUrl(this.aluno()?.fotoUrl ?? null));

  readonly temPendente = computed(() => this.livrosPrevistos().some((item) => item.status === 'pendente'));
  readonly temEmprestado = computed(() => this.livrosPrevistos().some((item) => item.status === 'emprestado'));

  ngOnInit(): void {
    const idParam = this.route.snapshot.paramMap.get('id');
    if (!idParam) {
      this.router.navigate(['/perfil-aluno']);
      return;
    }
    const id = Number(idParam);
    this.alunoId.set(id);
    this.carregar(id);
  }

  carregar(id: number): void {
    this.loading.set(true);
    this.alunoService
      .obter(id)
      .pipe(finalize(() => this.loading.set(false)))
      .subscribe({
        next: (aluno) => {
          this.aluno.set(aluno);
          this.carregarLivrosPrevistos(id);
          this.carregarEmprestimos(id);
        },
        error: (error) => {
          this.notification.error(this.notification.extractErrorMessage(error, 'Não foi possível carregar o aluno.'));
        }
      });
  }

  private carregarLivrosPrevistos(id: number): void {
    this.alunoService.livrosPrevistos(id).subscribe({
      next: (response) => this.livrosPrevistos.set(response.data),
      error: (error) => {
        this.notification.error(
          this.notification.extractErrorMessage(error, 'Não foi possível carregar os livros previstos do aluno.')
        );
      }
    });
  }

  private carregarEmprestimos(id: number): void {
    this.emprestimoService.listar({ alunoId: id }).subscribe({
      next: (response) => this.emprestimos.set(response.data),
      error: (error) => {
        this.notification.error(
          this.notification.extractErrorMessage(error, 'Não foi possível carregar o histórico de empréstimos.')
        );
      }
    });
  }

  alternarAssinatura(emprestimoId: number): void {
    this.emprestimoExpandidoId.set(this.emprestimoExpandidoId() === emprestimoId ? null : emprestimoId);
  }

  assinaturaUrlDe(emprestimo: Emprestimo): string | null {
    return uploadUrl(emprestimo.assinatura?.url ?? null);
  }

  statusClasse(status: LivroPrevisto['status']): string {
    switch (status) {
      case 'emprestado':
        return 'status-chip--warning';
      case 'devolvido':
        return 'status-chip--success';
      default:
        return 'status-chip--neutral';
    }
  }

  statusLabel(status: LivroPrevisto['status']): string {
    switch (status) {
      case 'emprestado':
        return 'Emprestado';
      case 'devolvido':
        return 'Devolvido';
      default:
        return 'Pendente';
    }
  }

  onSelecionarFoto(event: Event): void {
    const input = event.target as HTMLInputElement;
    const file = input.files?.[0];
    const id = this.alunoId();
    if (!file || !id) {
      return;
    }

    this.enviandoFoto.set(true);
    this.alunoService
      .uploadFoto(id, file)
      .pipe(finalize(() => this.enviandoFoto.set(false)))
      .subscribe({
        next: (aluno) => {
          this.aluno.set(aluno);
          this.notification.success('Foto atualizada com sucesso.');
        },
        error: (error) => {
          this.notification.error(this.notification.extractErrorMessage(error, 'Não foi possível enviar a foto.'));
        }
      });
    input.value = '';
  }

  irParaEmprestimo(): void {
    this.router.navigate(['/perfil-aluno', this.alunoId(), 'emprestimo']);
  }

  irParaDevolucao(): void {
    this.router.navigate(['/perfil-aluno', this.alunoId(), 'devolucao']);
  }
}
