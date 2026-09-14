import { Component, OnInit, inject, signal } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressBarModule } from '@angular/material/progress-bar';
import { MatTableModule } from '@angular/material/table';
import { MatTooltipModule } from '@angular/material/tooltip';
import { RouterLink } from '@angular/router';
import { finalize } from 'rxjs';
import { AuthService } from '../../../core/services/auth.service';
import { Curso } from '../../../core/models';
import { CursoService } from '../../../core/services/curso.service';
import { DialogService } from '../../../shared/services/dialog.service';
import { NotificationService } from '../../../shared/services/notification.service';

@Component({
  selector: 'app-cursos-list',
  standalone: true,
  imports: [RouterLink, MatButtonModule, MatIconModule, MatProgressBarModule, MatTableModule, MatTooltipModule],
  templateUrl: './cursos-list.component.html',
  styleUrl: './cursos-list.component.scss'
})
export class CursosListComponent implements OnInit {
  private readonly cursoService = inject(CursoService);
  private readonly dialogService = inject(DialogService);
  private readonly notification = inject(NotificationService);
  private readonly authService = inject(AuthService);

  readonly loading = signal(false);
  readonly cursos = signal<Curso[]>([]);
  readonly displayedColumns = ['nome', 'acoes'];
  readonly isAdmin = this.authService.isAdmin;

  ngOnInit(): void {
    this.carregar();
  }

  carregar(): void {
    this.loading.set(true);
    this.cursoService
      .listar()
      .pipe(finalize(() => this.loading.set(false)))
      .subscribe({
        next: (response) => this.cursos.set(response.data),
        error: (error) => {
          this.notification.error(this.notification.extractErrorMessage(error, 'Não foi possível carregar os cursos.'));
        }
      });
  }

  excluir(curso: Curso): void {
    this.dialogService.confirmDelete(`o curso "${curso.nome}"`).subscribe((confirmado) => {
      if (!confirmado) {
        return;
      }
      this.cursoService.remover(curso.id).subscribe({
        next: () => {
          this.notification.success('Curso excluído com sucesso.');
          this.carregar();
        },
        error: (error) => {
          this.notification.error(this.notification.extractErrorMessage(error, 'Não foi possível excluir o curso.'));
        }
      });
    });
  }
}
