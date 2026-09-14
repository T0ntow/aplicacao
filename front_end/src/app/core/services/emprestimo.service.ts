import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { ApiListResponse } from '../models/api-response.model';
import { Emprestimo, EmprestimoFiltro, EmprestimoPayload } from '../models/emprestimo.model';

@Injectable({ providedIn: 'root' })
export class EmprestimoService {
  private readonly baseUrl = `${environment.apiUrl}/emprestimos`;

  constructor(private readonly http: HttpClient) {}

  listar(filtro: EmprestimoFiltro = {}): Observable<ApiListResponse<Emprestimo>> {
    let params = new HttpParams();
    if (filtro.alunoId) {
      params = params.set('alunoId', filtro.alunoId);
    }
    if (filtro.turmaId) {
      params = params.set('turmaId', filtro.turmaId);
    }
    return this.http.get<ApiListResponse<Emprestimo>>(this.baseUrl, { params });
  }

  obter(id: number): Observable<Emprestimo> {
    return this.http.get<Emprestimo>(`${this.baseUrl}/${id}`);
  }

  criar(payload: EmprestimoPayload): Observable<Emprestimo> {
    return this.http.post<Emprestimo>(this.baseUrl, payload);
  }
}
