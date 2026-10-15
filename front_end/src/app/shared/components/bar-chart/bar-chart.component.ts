import { AfterViewInit, Component, ElementRef, OnChanges, OnDestroy, SimpleChanges, ViewChild, input } from '@angular/core';
import { Chart, type ChartConfiguration } from 'chart.js/auto';

/**
 * Gráfico de barras simples, reutilizável, construído sobre chart.js.
 * Usado no Dashboard ("Distribuições por mês") com dados reais agregados no cliente.
 */
@Component({
  selector: 'app-bar-chart',
  standalone: true,
  template: '<canvas #canvas></canvas>',
  styles: [
    `
      :host {
        display: block;
        position: relative;
        height: 260px;
      }
      canvas {
        width: 100% !important;
        height: 100% !important;
      }
    `
  ]
})
export class BarChartComponent implements AfterViewInit, OnChanges, OnDestroy {
  @ViewChild('canvas', { static: true }) private readonly canvasRef!: ElementRef<HTMLCanvasElement>;

  readonly labels = input<string[]>([]);
  readonly data = input<number[]>([]);
  readonly color = input<string>('#1f9d5c');

  private chart: Chart | null = null;

  ngAfterViewInit(): void {
    this.render();
  }

  ngOnChanges(changes: SimpleChanges): void {
    if (!changes['labels']?.firstChange && !changes['data']?.firstChange) {
      this.render();
    }
  }

  ngOnDestroy(): void {
    this.chart?.destroy();
  }

  private render(): void {
    if (!this.canvasRef) {
      return;
    }
    const config: ChartConfiguration<'bar'> = {
      type: 'bar',
      data: {
        labels: this.labels(),
        datasets: [
          {
            data: this.data(),
            backgroundColor: this.color(),
            borderRadius: 6,
            maxBarThickness: 36
          }
        ]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: { display: false },
          tooltip: { enabled: true }
        },
        scales: {
          x: { grid: { display: false } },
          y: { beginAtZero: true, ticks: { precision: 0 } }
        }
      }
    };

    if (this.chart) {
      this.chart.data.labels = this.labels();
      this.chart.data.datasets[0].data = this.data();
      this.chart.data.datasets[0].backgroundColor = this.color();
      this.chart.update();
      return;
    }

    this.chart = new Chart(this.canvasRef.nativeElement, config);
  }
}
