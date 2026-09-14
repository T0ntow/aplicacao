import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import {
  Aluno,
  AlunoPayload,
  ImportacaoConfirmarResposta,
  ImportacaoLinha,
  ImportacaoPreviewResposta
} from '../models/aluno.model';
import { ApiListResponse } from '../models/api-response.model';
import { LivroPrevisto } from '../models/emprestimo.model';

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

  livrosPrevistos(id: number): Observable<ApiListResponse<LivroPrevisto>> {
    return this.http.get<ApiListResponse<LivroPrevisto>>(`${this.baseUrl}/${id}/livros-previstos`);
  }

  uploadFoto(id: number, file: File): Observable<Aluno> {
    const formData = new FormData();
    formData.append('foto', file);
    return this.http.post<Aluno>(`${this.baseUrl}/${id}/foto`, formData);
  }

  importarPreview(file: File): Observable<ImportacaoPreviewResposta> {
    const formData = new FormData();
    formData.append('planilha', file);
    return this.http.post<ImportacaoPreviewResposta>(`${this.baseUrl}/importar/preview`, formData);
  }

  importarConfirmar(linhas: ImportacaoLinha[]): Observable<ImportacaoConfirmarResposta> {
    return this.http.post<ImportacaoConfirmarResposta>(`${this.baseUrl}/importar/confirmar`, { linhas });
  }
}
