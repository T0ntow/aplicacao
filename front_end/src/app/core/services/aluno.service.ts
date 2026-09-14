import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { Aluno, AlunoPayload } from '../models/aluno.model';
import { ApiListResponse } from '../models/api-response.model';

export interface AlunoFiltro {
  turmaId?: number;
  nome?: string;
}

@Injectable({ providedIn: 'root' })
export class AlunoService {
  private readonly baseUrl = `${environment.apiUrl}/alunos`;

  constructor(private readonly http: HttpClient) {}

  listar(filtro: AlunoFiltro = {}): Observable<ApiListResponse<Aluno>> {
    let params = new HttpParams();
    if (filtro.turmaId) {
      params = params.set('turmaId', filtro.turmaId);
    }
    if (filtro.nome) {
      params = params.set('nome', filtro.nome);
    }
    return this.http.get<ApiListResponse<Aluno>>(this.baseUrl, { params });
  }

  obter(id: number): Observable<Aluno> {
    return this.http.get<Aluno>(`${this.baseUrl}/${id}`);
  }

  criar(payload: AlunoPayload): Observable<Aluno> {
    return this.http.post<Aluno>(this.baseUrl, payload);
  }

  atualizar(id: number, payload: AlunoPayload): Observable<Aluno> {
    return this.http.put<Aluno>(`${this.baseUrl}/${id}`, payload);
  }

  remover(id: number): Observable<void> {
    return this.http.delete<void>(`${this.baseUrl}/${id}`);
  }
}
