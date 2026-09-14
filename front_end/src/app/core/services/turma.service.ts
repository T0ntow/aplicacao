import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { Aluno } from '../models/aluno.model';
import { ApiListResponse } from '../models/api-response.model';
import { Turma, TurmaPayload } from '../models/turma.model';

export interface TurmaFiltro {
  cursoId?: number;
  anoSerieId?: number;
  anoLetivo?: number;
}

@Injectable({ providedIn: 'root' })
export class TurmaService {
  private readonly baseUrl = `${environment.apiUrl}/turmas`;

  constructor(private readonly http: HttpClient) {}

  listar(filtro: TurmaFiltro = {}): Observable<ApiListResponse<Turma>> {
    let params = new HttpParams();
    if (filtro.cursoId) {
      params = params.set('cursoId', filtro.cursoId);
    }
    if (filtro.anoSerieId) {
      params = params.set('anoSerieId', filtro.anoSerieId);
    }
    if (filtro.anoLetivo) {
      params = params.set('anoLetivo', filtro.anoLetivo);
    }
    return this.http.get<ApiListResponse<Turma>>(this.baseUrl, { params });
  }

  obter(id: number): Observable<Turma> {
    return this.http.get<Turma>(`${this.baseUrl}/${id}`);
  }

  criar(payload: TurmaPayload): Observable<Turma> {
    return this.http.post<Turma>(this.baseUrl, payload);
  }

  atualizar(id: number, payload: TurmaPayload): Observable<Turma> {
    return this.http.put<Turma>(`${this.baseUrl}/${id}`, payload);
  }

  remover(id: number): Observable<void> {
    return this.http.delete<void>(`${this.baseUrl}/${id}`);
  }

  listarAlunos(id: number): Observable<ApiListResponse<Aluno>> {
    return this.http.get<ApiListResponse<Aluno>>(`${this.baseUrl}/${id}/alunos`);
  }
}
