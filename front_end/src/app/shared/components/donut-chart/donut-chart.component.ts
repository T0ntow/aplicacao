import { AfterViewInit, Component, ElementRef, OnChanges, OnDestroy, SimpleChanges, ViewChild, input } from '@angular/core';
import { Chart, type ChartConfiguration } from 'chart.js/auto';

const PALETA_PADRAO = ['#1f9d5c', '#3d6b8a', '#b2740a', '#7d4fb2', '#c22b2b', '#0f766e', '#94a3b8'];

/**
 * Gráfico de rosca (donut) reutilizável, construído sobre chart.js.
 * Usado em Relatórios (distribuição por curso) e preparado para reuso no Dashboard.
 */
@Component({
  selector: 'app-donut-chart',
  standalone: true,
  template: '<canvas #canvas></canvas>',
  styles: [
    `
      :host {
        display: block;
        position: relative;
        height: 240px;
      }
      canvas {
        width: 100% !important;
        height: 100% !important;
      }
    `
  ]
})
export class DonutChartComponent implements AfterViewInit, OnChanges, OnDestroy {
  @ViewChild('canvas', { static: true }) private readonly canvasRef!: ElementRef<HTMLCanvasElement>;

  readonly labels = input<string[]>([]);
  readonly data = input<number[]>([]);
  readonly colors = input<string[]>(PALETA_PADRAO);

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
    const config: ChartConfiguration<'doughnut'> = {
      type: 'doughnut',
      data: {
        labels: this.labels(),
        datasets: [
          {
            data: this.data(),
            backgroundColor: this.colors(),
            borderWidth: 0,
            hoverOffset: 4
          }
        ]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        cutout: '68%',
        plugins: {
          legend: {
            position: 'right',
            labels: { boxWidth: 10, padding: 12, font: { size: 12 } }
          }
        }
      }
    };

    if (this.chart) {
      this.chart.data.labels = this.labels();
      this.chart.data.datasets[0].data = this.data();
      this.chart.data.datasets[0].backgroundColor = this.colors();
      this.chart.update();
      return;
    }

    this.chart = new Chart(this.canvasRef.nativeElement, config);
  }
}
