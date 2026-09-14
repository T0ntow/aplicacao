import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { ApiListResponse } from '../models/api-response.model';
import { Exemplar, ExemplarPayload } from '../models/exemplar.model';

@Injectable({ providedIn: 'root' })
export class ExemplarService {
  private readonly baseUrl = environment.apiUrl;

  constructor(private readonly http: HttpClient) {}

  listarPorLivro(livroId: number): Observable<ApiListResponse<Exemplar>> {
    return this.http.get<ApiListResponse<Exemplar>>(`${this.baseUrl}/livros/${livroId}/exemplares`);
  }

  criar(livroId: number, payload: ExemplarPayload): Observable<Exemplar> {
    return this.http.post<Exemplar>(`${this.baseUrl}/livros/${livroId}/exemplares`, payload);
  }

  obter(id: number): Observable<Exemplar> {
    return this.http.get<Exemplar>(`${this.baseUrl}/exemplares/${id}`);
  }

  atualizar(id: number, payload: Partial<Pick<Exemplar, 'estadoFisico' | 'status'>>): Observable<Exemplar> {
    return this.http.put<Exemplar>(`${this.baseUrl}/exemplares/${id}`, payload);
  }

  remover(id: number): Observable<void> {
    return this.http.delete<void>(`${this.baseUrl}/exemplares/${id}`);
  }
}
