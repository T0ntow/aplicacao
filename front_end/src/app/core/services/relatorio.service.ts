import { HttpClient, HttpParams, HttpResponse } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { StatusDistribuicao } from '../models/distribuicao.model';

export type TipoRelatorio = 'acervo' | 'distribuicoes' | 'atrasos';
export type FormatoRelatorio = 'csv' | 'pdf';

export interface RelatorioFiltro {
  turmaId?: number;
  status?: StatusDistribuicao;
}

@Injectable({ providedIn: 'root' })
export class RelatorioService {
  private readonly baseUrl = `${environment.apiUrl}/relatorios`;

  constructor(private readonly http: HttpClient) {}

  gerar(
    tipo: TipoRelatorio,
    formato: FormatoRelatorio,
    filtro: RelatorioFiltro = {}
  ): Observable<HttpResponse<Blob>> {
    let params = new HttpParams().set('formato', formato);
    if (filtro.turmaId) {
      params = params.set('turmaId', filtro.turmaId);
    }
    if (filtro.status) {
      params = params.set('status', filtro.status);
    }
    return this.http.get(`${this.baseUrl}/${tipo}`, {
      params,
      responseType: 'blob',
      observe: 'response'
    });
  }
}
