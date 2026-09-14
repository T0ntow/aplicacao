import { Injectable } from '@angular/core';
import { MatSnackBar } from '@angular/material/snack-bar';

@Injectable({ providedIn: 'root' })
export class NotificationService {
  constructor(private readonly snackBar: MatSnackBar) {}

  success(message: string): void {
    this.snackBar.open(message, 'Fechar', {
      duration: 4000,
      panelClass: ['snackbar-success'],
      horizontalPosition: 'end',
      verticalPosition: 'top'
    });
  }

  error(message: string): void {
    this.snackBar.open(message, 'Fechar', {
      duration: 6000,
      panelClass: ['snackbar-error'],
      horizontalPosition: 'end',
      verticalPosition: 'top'
    });
  }

  info(message: string): void {
    this.snackBar.open(message, 'Fechar', {
      duration: 4000,
      horizontalPosition: 'end',
      verticalPosition: 'top'
    });
  }

  /** Extrai a mensagem de erro no formato do contrato: { error: string }. */
  extractErrorMessage(error: unknown, fallback = 'Ocorreu um erro inesperado.'): string {
    if (error && typeof error === 'object' && 'error' in error) {
      const inner = (error as { error?: unknown }).error;
      if (inner && typeof inner === 'object' && 'error' in inner) {
        const message = (inner as { error?: unknown }).error;
        if (typeof message === 'string') {
          return message;
        }
      }
    }
    return fallback;
  }
}
