import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { ApiListResponse } from '../models/api-response.model';
import {
  Devolucao,
  DevolucaoLoteItemPayload,
  DevolucaoLoteResultado,
  DevolucaoPayload
} from '../models/devolucao.model';

export interface DevolucaoFiltro {
  turmaId?: number;
  alunoId?: number;
  atrasada?: boolean;
}

@Injectable({ providedIn: 'root' })
export class DevolucaoService {
  private readonly baseUrl = `${environment.apiUrl}/devolucoes`;

  constructor(private readonly http: HttpClient) {}

  listar(filtro: DevolucaoFiltro = {}): Observable<ApiListResponse<Devolucao>> {
    let params = new HttpParams();
    if (filtro.turmaId) {
      params = params.set('turmaId', filtro.turmaId);
    }
    if (filtro.alunoId) {
      params = params.set('alunoId', filtro.alunoId);
    }
    if (filtro.atrasada !== undefined) {
      params = params.set('atrasada', filtro.atrasada);
    }
    return this.http.get<ApiListResponse<Devolucao>>(this.baseUrl, { params });
  }

  obter(id: number): Observable<Devolucao> {
    return this.http.get<Devolucao>(`${this.baseUrl}/${id}`);
  }

  registrar(payload: DevolucaoPayload): Observable<Devolucao> {
    return this.http.post<Devolucao>(this.baseUrl, payload);
  }

  devolverLote(itens: DevolucaoLoteItemPayload[]): Observable<DevolucaoLoteResultado> {
    return this.http.post<DevolucaoLoteResultado>(`${this.baseUrl}/lote`, { itens });
  }
}
