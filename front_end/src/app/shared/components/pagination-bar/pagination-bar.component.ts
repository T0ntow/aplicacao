import { Component, computed, input, output } from '@angular/core';
import { MatIconModule } from '@angular/material/icon';

/**
 * Barra de paginação com numeração de páginas, no padrão visual do design system
 * (texto "Mostrando X-Y de Z" + botões numerados), usada nas telas de listagem.
 */
@Component({
  selector: 'app-pagination-bar',
  standalone: true,
  imports: [MatIconModule],
  templateUrl: './pagination-bar.component.html',
  styleUrl: './pagination-bar.component.scss'
})
export class PaginationBarComponent {
  readonly length = input.required<number>();
  readonly pageSize = input<number>(10);
  readonly pageIndex = input<number>(0);
  readonly itemLabel = input<string>('itens');

  readonly pageChange = output<number>();

  readonly totalPages = computed(() => Math.max(1, Math.ceil(this.length() / this.pageSize())));

  readonly inicio = computed(() => (this.length() === 0 ? 0 : this.pageIndex() * this.pageSize() + 1));
  readonly fim = computed(() => Math.min(this.length(), (this.pageIndex() + 1) * this.pageSize()));

  readonly paginas = computed<(number | 'ellipsis')[]>(() => {
    const total = this.totalPages();
    const atual = this.pageIndex();
    if (total <= 7) {
      return Array.from({ length: total }, (_, i) => i);
    }

    const paginas = new Set<number>([0, total - 1, atual - 1, atual, atual + 1]);
    const ordenadas = Array.from(paginas)
      .filter((p) => p >= 0 && p < total)
      .sort((a, b) => a - b);

    const resultado: (number | 'ellipsis')[] = [];
    let anterior: number | null = null;
    for (const pagina of ordenadas) {
      if (anterior !== null && pagina - anterior > 1) {
        resultado.push('ellipsis');
      }
      resultado.push(pagina);
      anterior = pagina;
    }
    return resultado;
  });

  irPara(pagina: number): void {
    if (pagina < 0 || pagina >= this.totalPages() || pagina === this.pageIndex()) {
      return;
    }
    this.pageChange.emit(pagina);
  }

  anterior(): void {
    this.irPara(this.pageIndex() - 1);
  }

  proxima(): void {
    this.irPara(this.pageIndex() + 1);
  }
}
