import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { MatChipsModule } from '@angular/material/chips';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatMenuModule } from '@angular/material/menu';
import { MatProgressBarModule } from '@angular/material/progress-bar';
import { MatTableModule } from '@angular/material/table';
import { MatTooltipModule } from '@angular/material/tooltip';
import { RouterLink } from '@angular/router';
import { debounceTime, finalize } from 'rxjs';
import { AuthService } from '../../../core/services/auth.service';
import { Livro } from '../../../core/models';
import { LivroService } from '../../../core/services/livro.service';
import { DialogService } from '../../../shared/services/dialog.service';
import { NotificationService } from '../../../shared/services/notification.service';
import { PaginationBarComponent } from '../../../shared/components/pagination-bar/pagination-bar.component';

@Component({
  selector: 'app-livros-list',
  standalone: true,
  imports: [
    ReactiveFormsModule,
    RouterLink,
    MatButtonModule,
    MatCardModule,
    MatCheckboxModule,
    MatChipsModule,
    MatFormFieldModule,
    MatIconModule,
    MatInputModule,
    MatMenuModule,
    MatProgressBarModule,
    MatTableModule,
    MatTooltipModule,
    PaginationBarComponent
  ],
  templateUrl: './livros-list.component.html',
  styleUrl: './livros-list.component.scss'
})
export class LivrosListComponent implements OnInit {
  private readonly fb = inject(FormBuilder);
  private readonly livroService = inject(LivroService);
  private readonly dialogService = inject(DialogService);
  private readonly notification = inject(NotificationService);
  private readonly authService = inject(AuthService);

  readonly loading = signal(false);
  readonly livros = signal<Livro[]>([]);
  readonly displayedColumns = [
    'capa',
    'titulo',
    'autor',
    'disciplina',
    'editora',
    'anoSerie',
    'quantidadeTotal',
    'disponiveis',
    'acoes'
  ];

  readonly filtroForm = this.fb.nonNullable.group({
    titulo: '',
    disciplina: ''
  });

  readonly somenteDisponiveis = signal(false);

  readonly isAdmin = this.authService.isAdmin;

  readonly pageIndex = signal(0);
  readonly pageSize = signal(10);

  readonly disciplinasDisponiveis = computed(() => {
    const unicas = new Set(this.livros().map((livro) => livro.disciplina).filter(Boolean));
    return Array.from(unicas).sort();
  });

  readonly livrosFiltrados = computed(() => {
    if (!this.somenteDisponiveis()) {
      return this.livros();
    }
    return this.livros().filter((livro) => (livro.contagemExemplares?.disponivel ?? 0) > 0);
  });

  readonly livrosPaginados = computed(() => {
    const start = this.pageIndex() * this.pageSize();
    return this.livrosFiltrados().slice(start, start + this.pageSize());
  });

  ngOnInit(): void {
    this.carregar();
    this.filtroForm.valueChanges.pipe(debounceTime(350)).subscribe(() => {
      this.pageIndex.set(0);
      this.carregar();
    });
  }

  carregar(): void {
    this.loading.set(true);
    const { titulo, disciplina } = this.filtroForm.getRawValue();
    this.livroService
      .listar({ titulo: titulo || undefined, disciplina: disciplina || undefined })
      .pipe(finalize(() => this.loading.set(false)))
      .subscribe({
        next: (response) => this.livros.set(response.data),
        error: (error) => {
          this.notification.error(this.notification.extractErrorMessage(error, 'Não foi possível carregar os livros.'));
        }
      });
  }

  filtrarPorDisciplina(disciplina: string): void {
    const atual = this.filtroForm.controls.disciplina.value;
    this.filtroForm.controls.disciplina.setValue(atual === disciplina ? '' : disciplina);
  }

  limparDisciplina(): void {
    this.filtroForm.controls.disciplina.setValue('');
  }

  onPageChange(pageIndex: number): void {
    this.pageIndex.set(pageIndex);
  }

  alternarSomenteDisponiveis(marcado: boolean): void {
    this.somenteDisponiveis.set(marcado);
    this.pageIndex.set(0);
  }

  disponibilidadeClasse(livro: Livro): string {
    const disponivel = livro.contagemExemplares?.disponivel ?? 0;
    const total = livro.quantidadeTotal || 1;
    const proporcao = disponivel / total;
    if (disponivel === 0) {
      return 'status-chip--danger';
    }
    if (proporcao < 0.2) {
      return 'status-chip--warning';
    }
    return 'status-chip--success';
  }

  excluir(livro: Livro): void {
    this.dialogService.confirmDelete(`o livro "${livro.titulo}"`).subscribe((confirmado) => {
      if (!confirmado) {
        return;
      }
      this.livroService.remover(livro.id).subscribe({
        next: () => {
          this.notification.success('Livro excluído com sucesso.');
          this.carregar();
        },
        error: (error) => {
          this.notification.error(this.notification.extractErrorMessage(error, 'Não foi possível excluir o livro.'));
        }
      });
    });
  }
}
