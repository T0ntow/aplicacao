import { A11yModule } from '@angular/cdk/a11y';
import { Component, Inject } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import {
  MAT_DIALOG_DATA,
  MatDialogActions,
  MatDialogContent,
  MatDialogRef,
  MatDialogTitle
} from '@angular/material/dialog';
import { MatIconModule } from '@angular/material/icon';

export interface ConfirmDialogData {
  titulo: string;
  mensagem: string;
  textoConfirmar?: string;
  textoCancelar?: string;
  destrutivo?: boolean;
}

@Component({
  selector: 'app-confirm-dialog',
  standalone: true,
  imports: [A11yModule, MatButtonModule, MatDialogActions, MatDialogContent, MatDialogTitle, MatIconModule],
  template: `
    <h2 mat-dialog-title>
      @if (data.destrutivo) {
        <mat-icon color="warn" class="dialog-icon">warning</mat-icon>
      }
      {{ data.titulo }}
    </h2>
    <mat-dialog-content>{{ data.mensagem }}</mat-dialog-content>
    <mat-dialog-actions align="end">
      <button mat-button (click)="dialogRef.close(false)">
        {{ data.textoCancelar || 'Cancelar' }}
      </button>
      <button
        mat-flat-button
        [color]="data.destrutivo ? 'warn' : 'primary'"
        (click)="dialogRef.close(true)"
        cdkFocusInitial
      >
        {{ data.textoConfirmar || 'Confirmar' }}
      </button>
    </mat-dialog-actions>
  `,
  styles: [
    `
      .dialog-icon {
        vertical-align: middle;
        margin-right: 8px;
      }
    `
  ]
})
export class ConfirmDialogComponent {
  constructor(
    public readonly dialogRef: MatDialogRef<ConfirmDialogComponent, boolean>,
    @Inject(MAT_DIALOG_DATA) public readonly data: ConfirmDialogData
  ) {}
}
