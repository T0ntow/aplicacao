import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { DatePipe } from '@angular/common';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressBarModule } from '@angular/material/progress-bar';
import { RouterLink } from '@angular/router';
import { finalize } from 'rxjs/operators';
import { AtividadeService } from '../../../core/services/atividade.service';
import { AtividadeRecente, TipoAtividade } from '../../../core/models';
import { NotificationService } from '../../../shared/services/notification.service';
import { PaginationBarComponent } from '../../../shared/components/pagination-bar/pagination-bar.component';
import { atividadeChipClass, atividadeDotClass, atividadeTipoLabel, tempoRelativo } from '../../../shared/utils/atividade.util';

type FiltroTipo = 'todas' | TipoAtividade;

@Component({
  selector: 'app-atividades-list',
  standalone: true,
  imports: [DatePipe, MatButtonModule, MatCardModule, MatIconModule, MatProgressBarModule, RouterLink, PaginationBarComponent],
  templateUrl: './atividades-list.component.html',
  styleUrl: './atividades-list.component.scss'
})
export class AtividadesListComponent implements OnInit {
  private readonly atividadeService = inject(AtividadeService);
  private readonly notification = inject(NotificationService);

  readonly loading = signal(true);
  readonly atividades = signal<AtividadeRecente[]>([]);
  readonly filtro = signal<FiltroTipo>('todas');

  readonly pageIndex = signal(0);
  readonly pageSize = signal(15);

  readonly filtros: { valor: FiltroTipo; label: string }[] = [
    { valor: 'todas', label: 'Todas' },
    { valor: 'distribuicao', label: 'Distribuições' },
    { valor: 'devolucao-ok', label: 'Devoluções' },
    { valor: 'devolucao-dano', label: 'Danos' },
    { valor: 'devolucao-perda', label: 'Extravios' }
  ];

  readonly atividadesFiltradas = computed(() => {
    const filtro = this.filtro();
    if (filtro === 'todas') {
      return this.atividades();
    }
    return this.atividades().filter((a) => a.tipo === filtro);
  });

  readonly atividadesPaginadas = computed(() => {
    const start = this.pageIndex() * this.pageSize();
    return this.atividadesFiltradas().slice(start, start + this.pageSize());
  });

  readonly tempoRelativo = tempoRelativo;
  readonly atividadeIconClass = atividadeDotClass;
  readonly atividadeChipClass = atividadeChipClass;
  readonly atividadeTipoLabel = atividadeTipoLabel;

  ngOnInit(): void {
    this.carregar();
  }

  carregar(): void {
    this.loading.set(true);
    this.atividadeService
      .listar()
      .pipe(finalize(() => this.loading.set(false)))
      .subscribe({
        next: (atividades) => this.atividades.set(atividades),
        error: (error) => {
          this.notification.error(
            this.notification.extractErrorMessage(error, 'Não foi possível carregar o histórico de atividades.')
          );
        }
      });
  }

  selecionarFiltro(valor: FiltroTipo): void {
    this.filtro.set(valor);
    this.pageIndex.set(0);
  }

  onPageChange(pageIndex: number): void {
    this.pageIndex.set(pageIndex);
  }
}
