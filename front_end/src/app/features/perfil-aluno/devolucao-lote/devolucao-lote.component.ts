import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { MatButtonModule } from '@angular/material/button';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatProgressBarModule } from '@angular/material/progress-bar';
import { MatSelectModule } from '@angular/material/select';
import { finalize } from 'rxjs';
import { Aluno, DevolucaoLoteResultado, EstadoFisico, LivroPrevisto } from '../../../core/models';
import { AlunoService } from '../../../core/services/aluno.service';
import { DevolucaoService } from '../../../core/services/devolucao.service';
import { NotificationService } from '../../../shared/services/notification.service';

interface ItemDevolucao {
  distribuicaoId: number;
  titulo: string;
  selecionado: boolean;
  estadoFisicoDevolucao: EstadoFisico;
  perdido: boolean;
  observacoes: string;
}

@Component({
  selector: 'app-devolucao-lote-flow',
  standalone: true,
  imports: [
    FormsModule,
    RouterLink,
    MatButtonModule,
    MatCheckboxModule,
    MatFormFieldModule,
    MatIconModule,
    MatInputModule,
    MatProgressBarModule,
    MatSelectModule
  ],
  templateUrl: './devolucao-lote.component.html',
  styleUrl: './devolucao-lote.component.scss'
})
export class DevolucaoLoteFlowComponent implements OnInit {
  private readonly alunoService = inject(AlunoService);
  private readonly devolucaoService = inject(DevolucaoService);
  private readonly notification = inject(NotificationService);
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);

  readonly estados: EstadoFisico[] = ['novo', 'bom', 'regular', 'danificado'];

  readonly alunoId = signal<number | null>(null);
  readonly aluno = signal<Aluno | null>(null);
  readonly loading = signal(false);
  readonly saving = signal(false);
  readonly itens = signal<ItemDevolucao[]>([]);
  readonly resultado = signal<DevolucaoLoteResultado | null>(null);

  readonly algumSelecionado = computed(() => this.itens().some((item) => item.selecionado));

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

  private carregar(id: number): void {
    this.loading.set(true);
    this.alunoService.obter(id).subscribe((aluno) => this.aluno.set(aluno));
    this.alunoService
      .livrosPrevistos(id)
      .pipe(finalize(() => this.loading.set(false)))
      .subscribe({
        next: (response) => {
          const emprestados = response.data.filter(
            (item): item is LivroPrevisto & { distribuicaoId: number } =>
              item.status === 'emprestado' && item.distribuicaoId !== null
          );
          this.itens.set(
            emprestados.map((item) => ({
              distribuicaoId: item.distribuicaoId,
              titulo: item.livro.titulo,
              selecionado: true,
              estadoFisicoDevolucao: 'bom',
              perdido: false,
              observacoes: ''
            }))
          );
        },
        error: (error) => {
          this.notification.error(
            this.notification.extractErrorMessage(error, 'Não foi possível carregar os livros emprestados.')
          );
        }
      });
  }

  private atualizarItem(distribuicaoId: number, alteracoes: Partial<ItemDevolucao>): void {
    this.itens.update((lista) =>
      lista.map((item) => (item.distribuicaoId === distribuicaoId ? { ...item, ...alteracoes } : item))
    );
  }

  alternarSelecao(item: ItemDevolucao): void {
    this.atualizarItem(item.distribuicaoId, { selecionado: !item.selecionado });
  }

  definirEstado(item: ItemDevolucao, estado: EstadoFisico): void {
    this.atualizarItem(item.distribuicaoId, { estadoFisicoDevolucao: estado });
  }

  alternarPerdido(item: ItemDevolucao, perdido: boolean): void {
    this.atualizarItem(item.distribuicaoId, { perdido });
  }

  definirObservacoes(item: ItemDevolucao, observacoes: string): void {
    this.atualizarItem(item.distribuicaoId, { observacoes });
  }

  confirmar(): void {
    const selecionados = this.itens().filter((item) => item.selecionado);
    if (selecionados.length === 0) {
      this.notification.error('Selecione ao menos um livro para devolver.');
      return;
    }

    this.saving.set(true);
    const payloadItens = selecionados.map((item) => ({
      distribuicaoId: item.distribuicaoId,
      estadoFisicoDevolucao: item.estadoFisicoDevolucao,
      perdido: item.perdido,
      observacoes: item.observacoes || undefined
    }));

    this.devolucaoService
      .devolverLote(payloadItens)
      .pipe(finalize(() => this.saving.set(false)))
      .subscribe({
        next: (resultado) => {
          this.resultado.set(resultado);
          const sucesso = resultado.sucesso?.length ?? 0;
          const falhas = resultado.falhas?.length ?? 0;
          if (sucesso > 0 && falhas === 0) {
            this.notification.success(`${sucesso} devolução(ões) registrada(s) com sucesso.`);
          } else if (sucesso > 0 && falhas > 0) {
            this.notification.info(`${sucesso} devolução(ões) registrada(s). ${falhas} falharam.`);
          } else {
            this.notification.error('Nenhuma devolução pôde ser registrada.');
          }
        },
        error: (error) => {
          this.notification.error(
            this.notification.extractErrorMessage(error, 'Não foi possível registrar a devolução em lote.')
          );
        }
      });
  }

  concluir(): void {
    this.router.navigate(['/perfil-aluno', this.alunoId()]);
  }
}
