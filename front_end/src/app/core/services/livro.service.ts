import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { ApiListResponse } from '../models/api-response.model';
import { Livro, LivroPayload } from '../models/livro.model';

export interface LivroFiltro {
  disciplina?: string;
  titulo?: string;
  anoSerieId?: number;
}

@Injectable({ providedIn: 'root' })
export class LivroService {
  private readonly baseUrl = `${environment.apiUrl}/livros`;

  constructor(private readonly http: HttpClient) {}

  listar(filtro: LivroFiltro = {}): Observable<ApiListResponse<Livro>> {
    let params = new HttpParams();
    if (filtro.disciplina) {
      params = params.set('disciplina', filtro.disciplina);
    }
    if (filtro.titulo) {
      params = params.set('titulo', filtro.titulo);
    }
    if (filtro.anoSerieId) {
      params = params.set('anoSerieId', filtro.anoSerieId);
    }
    return this.http.get<ApiListResponse<Livro>>(this.baseUrl, { params });
  }

  obter(id: number): Observable<Livro> {
    return this.http.get<Livro>(`${this.baseUrl}/${id}`);
  }

  criar(payload: LivroPayload): Observable<Livro> {
    return this.http.post<Livro>(this.baseUrl, payload);
  }

  atualizar(id: number, payload: LivroPayload): Observable<Livro> {
    return this.http.put<Livro>(`${this.baseUrl}/${id}`, payload);
  }

  remover(id: number): Observable<void> {
    return this.http.delete<void>(`${this.baseUrl}/${id}`);
  }
}
