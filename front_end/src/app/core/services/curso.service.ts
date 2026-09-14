import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { ApiListResponse } from '../models/api-response.model';
import { Curso, CursoPayload } from '../models/curso.model';

@Injectable({ providedIn: 'root' })
export class CursoService {
  private readonly baseUrl = `${environment.apiUrl}/cursos`;

  constructor(private readonly http: HttpClient) {}

  listar(): Observable<ApiListResponse<Curso>> {
    return this.http.get<ApiListResponse<Curso>>(this.baseUrl);
  }

  obter(id: number): Observable<Curso> {
    return this.http.get<Curso>(`${this.baseUrl}/${id}`);
  }

  criar(payload: CursoPayload): Observable<Curso> {
    return this.http.post<Curso>(this.baseUrl, payload);
  }

  atualizar(id: number, payload: CursoPayload): Observable<Curso> {
    return this.http.put<Curso>(`${this.baseUrl}/${id}`, payload);
  }

  remover(id: number): Observable<void> {
    return this.http.delete<void>(`${this.baseUrl}/${id}`);
  }
}
