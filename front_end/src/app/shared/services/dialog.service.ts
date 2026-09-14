import { Injectable } from '@angular/core';
import { MatDialog } from '@angular/material/dialog';
import { Observable, map } from 'rxjs';
import {
  ConfirmDialogComponent,
  ConfirmDialogData
} from '../components/confirm-dialog/confirm-dialog.component';

@Injectable({ providedIn: 'root' })
export class DialogService {
  constructor(private readonly dialog: MatDialog) {}

  confirm(data: ConfirmDialogData): Observable<boolean> {
    const ref = this.dialog.open(ConfirmDialogComponent, {
      data,
      width: '420px'
    });
    return ref.afterClosed().pipe(map((result) => !!result));
  }

  confirmDelete(nomeEntidade: string): Observable<boolean> {
    return this.confirm({
      titulo: 'Confirmar exclusão',
      mensagem: `Tem certeza que deseja excluir ${nomeEntidade}? Esta ação não pode ser desfeita.`,
      textoConfirmar: 'Excluir',
      destrutivo: true
    });
  }
}
