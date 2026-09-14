import { Component, ElementRef, OnInit, ViewChild, computed, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { MatButtonModule } from '@angular/material/button';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatNativeDateModule } from '@angular/material/core';
import { MatProgressBarModule } from '@angular/material/progress-bar';
import SignaturePad from 'signature_pad';
import { finalize } from 'rxjs';
import { Aluno, Emprestimo, LivroPrevisto } from '../../../core/models';
import { AlunoService } from '../../../core/services/aluno.service';
import { EmprestimoService } from '../../../core/services/emprestimo.service';
import { NotificationService } from '../../../shared/services/notification.service';
import { uploadUrl } from '../../../shared/utils/upload-url.util';

type Etapa = 'checklist' | 'assinatura' | 'resultado';

@Component({
  selector: 'app-emprestimo-flow',
  standalone: true,
  imports: [
    ReactiveFormsModule,
    RouterLink,
    MatButtonModule,
    MatCheckboxModule,
    MatDatepickerModule,
    MatFormFieldModule,
    MatIconModule,
    MatInputModule,
    MatNativeDateModule,
    MatProgressBarModule
  ],
  templateUrl: './emprestimo.component.html',
  styleUrl: './emprestimo.component.scss'
})
export class EmprestimoFlowComponent implements OnInit {
  private readonly fb = inject(FormBuilder);
  private readonly alunoService = inject(AlunoService);
  private readonly emprestimoService = inject(EmprestimoService);
  private readonly notification = inject(NotificationService);
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);

  @ViewChild('signatureCanvas') signatureCanvasRef?: ElementRef<HTMLCanvasElement>;
  private signaturePad?: SignaturePad;

  readonly alunoId = signal<number | null>(null);
  readonly aluno = signal<Aluno | null>(null);
  readonly loading = signal(false);
  readonly saving = signal(false);
  readonly etapa = signal<Etapa>('checklist');
  readonly resultado = signal<Emprestimo | null>(null);

  readonly pendentes = signal<LivroPrevisto[]>([]);
  readonly selecionados = signal<Set<number>>(new Set());

  readonly dataPrevistaControl = this.fb.nonNullable.control<Date | null>(this.dataPadrao(), Validators.required);

  readonly algumSelecionado = computed(() => this.selecionados().size > 0);
  readonly assinaturaUrl = computed(() => uploadUrl(this.resultado()?.assinatura?.url ?? null));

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

  private dataPadrao(): Date {
    const data = new Date();
    data.setDate(data.getDate() + 90);
    return data;
  }

  private carregar(id: number): void {
    this.loading.set(true);
    this.alunoService.obter(id).subscribe((aluno) => this.aluno.set(aluno));
    this.alunoService
      .livrosPrevistos(id)
      .pipe(finalize(() => this.loading.set(false)))
      .subscribe({
        next: (response) => {
          const pendentes = response.data.filter((item) => item.status === 'pendente');
          this.pendentes.set(pendentes);
          this.selecionados.set(new Set(pendentes.map((item) => item.livro.id)));
        },
        error: (error) => {
          this.notification.error(
            this.notification.extractErrorMessage(error, 'Não foi possível carregar os livros pendentes.')
          );
        }
      });
  }

  estaSelecionado(livroId: number): boolean {
    return this.selecionados().has(livroId);
  }

  alternarSelecao(livroId: number): void {
    const atual = new Set(this.selecionados());
    if (atual.has(livroId)) {
      atual.delete(livroId);
    } else {
      atual.add(livroId);
    }
    this.selecionados.set(atual);
  }

  avancarParaAssinatura(): void {
    if (!this.algumSelecionado() || this.dataPrevistaControl.invalid) {
      this.dataPrevistaControl.markAsTouched();
      this.notification.error('Selecione ao menos um livro e informe a data prevista de devolução.');
      return;
    }
    this.etapa.set('assinatura');
    setTimeout(() => this.iniciarCanvas(), 0);
  }

  voltarParaChecklist(): void {
    this.etapa.set('checklist');
  }

  private iniciarCanvas(): void {
    const canvas = this.signatureCanvasRef?.nativeElement;
    if (!canvas) {
      return;
    }
    const ratio = Math.max(window.devicePixelRatio || 1, 1);
    canvas.width = canvas.offsetWidth * ratio;
    canvas.height = canvas.offsetHeight * ratio;
    const context = canvas.getContext('2d');
    context?.scale(ratio, ratio);
    this.signaturePad = new SignaturePad(canvas, { backgroundColor: '#ffffff' });
  }

  limparAssinatura(): void {
    this.signaturePad?.clear();
  }

  confirmar(): void {
    const id = this.alunoId();
    const data = this.dataPrevistaControl.value;
    if (!id || !data) {
      return;
    }
    if (!this.signaturePad || this.signaturePad.isEmpty()) {
      this.notification.error('É necessário colher a assinatura do aluno para confirmar o empréstimo.');
      return;
    }

    const assinaturaBase64 = this.signaturePad.toDataURL('image/png');
    const livroIds = Array.from(this.selecionados());
    const dataPrevistaDevolucao = data.toISOString().slice(0, 10);

    this.saving.set(true);
    this.emprestimoService
      .criar({ alunoId: id, livroIds, dataPrevistaDevolucao, assinaturaBase64 })
      .pipe(finalize(() => this.saving.set(false)))
      .subscribe({
        next: (emprestimo) => {
          this.resultado.set(emprestimo);
          this.etapa.set('resultado');
          const falhas = emprestimo.falhas?.length ?? 0;
          const sucesso = emprestimo.sucesso?.length ?? 0;
          if (sucesso > 0 && falhas === 0) {
            this.notification.success(`Empréstimo registrado: ${sucesso} livro(s) entregue(s).`);
          } else if (sucesso > 0 && falhas > 0) {
            this.notification.info(`${sucesso} livro(s) entregue(s). ${falhas} livro(s) não puderam ser entregues.`);
          } else {
            this.notification.error('Nenhum livro pôde ser entregue. Verifique a disponibilidade de exemplares.');
          }
        },
        error: (error) => {
          this.notification.error(this.notification.extractErrorMessage(error, 'Não foi possível registrar o empréstimo.'));
        }
      });
  }

  concluir(): void {
    this.router.navigate(['/perfil-aluno', this.alunoId()]);
  }
}
