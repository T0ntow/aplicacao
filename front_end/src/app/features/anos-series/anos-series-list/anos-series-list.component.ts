import { Component, OnInit, inject, signal } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressBarModule } from '@angular/material/progress-bar';
import { MatTableModule } from '@angular/material/table';
import { MatTooltipModule } from '@angular/material/tooltip';
import { RouterLink } from '@angular/router';
import { finalize } from 'rxjs';
import { AuthService } from '../../../core/services/auth.service';
import { AnoSerie } from '../../../core/models';
import { AnoSerieService } from '../../../core/services/ano-serie.service';
import { DialogService } from '../../../shared/services/dialog.service';
import { NotificationService } from '../../../shared/services/notification.service';

@Component({
  selector: 'app-anos-series-list',
  standalone: true,
  imports: [RouterLink, MatButtonModule, MatIconModule, MatProgressBarModule, MatTableModule, MatTooltipModule],
  templateUrl: './anos-series-list.component.html',
  styleUrl: './anos-series-list.component.scss'
})
export class AnosSeriesListComponent implements OnInit {
  private readonly anoSerieService = inject(AnoSerieService);
  private readonly dialogService = inject(DialogService);
  private readonly notification = inject(NotificationService);
  private readonly authService = inject(AuthService);

  readonly loading = signal(false);
  readonly anosSeries = signal<AnoSerie[]>([]);
  readonly displayedColumns = ['ordem', 'nome', 'acoes'];
  readonly isAdmin = this.authService.isAdmin;

  ngOnInit(): void {
    this.carregar();
  }

  carregar(): void {
    this.loading.set(true);
    this.anoSerieService
      .listar()
      .pipe(finalize(() => this.loading.set(false)))
      .subscribe({
        next: (response) => this.anosSeries.set(response.data),
        error: (error) => {
          this.notification.error(
            this.notification.extractErrorMessage(error, 'Não foi possível carregar os anos/séries.')
          );
        }
      });
  }

  excluir(anoSerie: AnoSerie): void {
    this.dialogService.confirmDelete(`o ano/série "${anoSerie.nome}"`).subscribe((confirmado) => {
      if (!confirmado) {
        return;
      }
      this.anoSerieService.remover(anoSerie.id).subscribe({
        next: () => {
          this.notification.success('Ano/Série excluído com sucesso.');
          this.carregar();
        },
        error: (error) => {
          this.notification.error(this.notification.extractErrorMessage(error, 'Não foi possível excluir o ano/série.'));
        }
      });
    });
  }
}
