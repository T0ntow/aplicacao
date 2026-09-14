import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { ApiListResponse } from '../models/api-response.model';
import {
  Distribuicao,
  DistribuicaoKitPayload,
  DistribuicaoKitResultado,
  DistribuicaoPayload,
  StatusDistribuicao
} from '../models/distribuicao.model';

export interface DistribuicaoFiltro {
  turmaId?: number;
  alunoId?: number;
  livroId?: number;
  status?: StatusDistribuicao;
}

@Injectable({ providedIn: 'root' })
export class DistribuicaoService {
  private readonly baseUrl = `${environment.apiUrl}/distribuicoes`;

  constructor(private readonly http: HttpClient) {}

  listar(filtro: DistribuicaoFiltro = {}): Observable<ApiListResponse<Distribuicao>> {
    let params = new HttpParams();
    if (filtro.turmaId) {
      params = params.set('turmaId', filtro.turmaId);
    }
    if (filtro.alunoId) {
      params = params.set('alunoId', filtro.alunoId);
    }
    if (filtro.livroId) {
      params = params.set('livroId', filtro.livroId);
    }
    if (filtro.status) {
      params = params.set('status', filtro.status);
    }
    return this.http.get<ApiListResponse<Distribuicao>>(this.baseUrl, { params });
  }

  obter(id: number): Observable<Distribuicao> {
    return this.http.get<Distribuicao>(`${this.baseUrl}/${id}`);
  }

  criar(payload: DistribuicaoPayload): Observable<Distribuicao> {
    return this.http.post<Distribuicao>(this.baseUrl, payload);
  }

  criarKit(payload: DistribuicaoKitPayload): Observable<DistribuicaoKitResultado> {
    return this.http.post<DistribuicaoKitResultado>(`${this.baseUrl}/kit`, payload);
  }

  cancelar(id: number): Observable<void> {
    return this.http.delete<void>(`${this.baseUrl}/${id}`);
  }
}
