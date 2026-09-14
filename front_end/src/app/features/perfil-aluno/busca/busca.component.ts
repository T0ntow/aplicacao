import { Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { MatButtonModule } from '@angular/material/button';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatProgressBarModule } from '@angular/material/progress-bar';
import { debounceTime, finalize } from 'rxjs';
import { Aluno } from '../../../core/models';
import { AlunoService } from '../../../core/services/aluno.service';
import { NotificationService } from '../../../shared/services/notification.service';
import { uploadUrl } from '../../../shared/utils/upload-url.util';

@Component({
  selector: 'app-perfil-aluno-busca',
  standalone: true,
  imports: [ReactiveFormsModule, MatButtonModule, MatFormFieldModule, MatIconModule, MatInputModule, MatProgressBarModule],
  templateUrl: './busca.component.html',
  styleUrl: './busca.component.scss'
})
export class PerfilAlunoBuscaComponent {
  private readonly fb = inject(FormBuilder);
  private readonly alunoService = inject(AlunoService);
  private readonly notification = inject(NotificationService);
  private readonly router = inject(Router);

  readonly loading = signal(false);
  readonly resultados = signal<Aluno[]>([]);
  readonly buscou = signal(false);

  readonly form = this.fb.nonNullable.group({
    termo: ''
  });

  constructor() {
    this.form.controls.termo.valueChanges.pipe(debounceTime(300)).subscribe((termo) => this.buscar(termo));
  }

  private buscar(termo: string): void {
    const termoLimpo = termo.trim();
    if (!termoLimpo) {
      this.resultados.set([]);
      this.buscou.set(false);
      return;
    }

    this.loading.set(true);
    this.alunoService
      .listar({ nome: termoLimpo })
      .pipe(finalize(() => this.loading.set(false)))
      .subscribe({
        next: (response) => {
          const alvo = termoLimpo.toLowerCase();
          const filtrados = response.data.filter(
            (aluno) => aluno.nome.toLowerCase().includes(alvo) || aluno.matricula.toLowerCase().includes(alvo)
          );
          this.resultados.set(filtrados);
          this.buscou.set(true);
        },
        error: (error) => {
          this.notification.error(this.notification.extractErrorMessage(error, 'Não foi possível buscar alunos.'));
        }
      });
  }

  fotoUrl(aluno: Aluno): string | null {
    return uploadUrl(aluno.fotoUrl);
  }

  abrirPerfil(aluno: Aluno): void {
    this.router.navigate(['/perfil-aluno', aluno.id]);
  }
}
