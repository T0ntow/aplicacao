import { Component, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressBarModule } from '@angular/material/progress-bar';
import { MatTableModule } from '@angular/material/table';
import { MatTooltipModule } from '@angular/material/tooltip';
import { finalize } from 'rxjs';
import {
  ImportacaoConfirmarResposta,
  ImportacaoLinha,
  ImportacaoResumo
} from '../../../core/models';
import { AlunoService } from '../../../core/services/aluno.service';
import { NotificationService } from '../../../shared/services/notification.service';

@Component({
  selector: 'app-alunos-importacao',
  standalone: true,
  imports: [RouterLink, MatButtonModule, MatIconModule, MatProgressBarModule, MatTableModule, MatTooltipModule],
  templateUrl: './importacao.component.html',
  styleUrl: './importacao.component.scss'
})
export class AlunosImportacaoComponent {
  private readonly alunoService = inject(AlunoService);
  private readonly notification = inject(NotificationService);

  readonly loadingPreview = signal(false);
  readonly confirmando = signal(false);
  readonly linhas = signal<ImportacaoLinha[]>([]);
  readonly resumo = signal<ImportacaoResumo | null>(null);
  readonly resultadoFinal = signal<ImportacaoConfirmarResposta | null>(null);
  readonly nomeArquivo = signal<string | null>(null);

  readonly displayedColumns = ['sel', 'linha', 'nome', 'matricula', 'turma', 'curso', 'anoSerie', 'acao', 'erros'];

  onSelecionarArquivo(event: Event): void {
    const input = event.target as HTMLInputElement;
    const file = input.files?.[0];
    if (!file) {
      return;
    }

    this.nomeArquivo.set(file.name);
    this.resultadoFinal.set(null);
    this.loadingPreview.set(true);
    this.alunoService
      .importarPreview(file)
      .pipe(finalize(() => this.loadingPreview.set(false)))
      .subscribe({
        next: (resposta) => {
          this.linhas.set(resposta.linhas.map((linha) => ({ ...linha, selecionada: linha.valida })));
          this.resumo.set(resposta.resumo);
        },
        error: (error) => {
          this.notification.error(
            this.notification.extractErrorMessage(error, 'Não foi possível processar a planilha.')
          );
        }
      });
    input.value = '';
  }

  alternarSelecao(linha: ImportacaoLinha): void {
    if (!linha.valida) {
      return;
    }
    this.linhas.update((lista) =>
      lista.map((item) => (item === linha ? { ...item, selecionada: !item.selecionada } : item))
    );
  }

  confirmar(): void {
    const selecionadas = this.linhas().filter((linha) => linha.valida && linha.selecionada);
    if (selecionadas.length === 0) {
      this.notification.error('Nenhuma linha válida selecionada para importação.');
      return;
    }

    this.confirmando.set(true);
    this.alunoService
      .importarConfirmar(selecionadas)
      .pipe(finalize(() => this.confirmando.set(false)))
      .subscribe({
        next: (resultado) => {
          this.resultadoFinal.set(resultado);
          this.notification.success(
            `Importação concluída: ${resultado.criados.length} criado(s), ${resultado.atualizados.length} atualizado(s).`
          );
        },
        error: (error) => {
          this.notification.error(this.notification.extractErrorMessage(error, 'Não foi possível confirmar a importação.'));
        }
      });
  }

  reiniciar(): void {
    this.linhas.set([]);
    this.resumo.set(null);
    this.resultadoFinal.set(null);
    this.nomeArquivo.set(null);
  }
}
