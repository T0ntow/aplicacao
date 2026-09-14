import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { ApiListResponse } from '../models/api-response.model';
import { AnoSerie, AnoSeriePayload } from '../models/ano-serie.model';

@Injectable({ providedIn: 'root' })
export class AnoSerieService {
  private readonly baseUrl = `${environment.apiUrl}/anos-series`;

  constructor(private readonly http: HttpClient) {}

  listar(): Observable<ApiListResponse<AnoSerie>> {
    return this.http.get<ApiListResponse<AnoSerie>>(this.baseUrl);
  }

  obter(id: number): Observable<AnoSerie> {
    return this.http.get<AnoSerie>(`${this.baseUrl}/${id}`);
  }

  criar(payload: AnoSeriePayload): Observable<AnoSerie> {
    return this.http.post<AnoSerie>(this.baseUrl, payload);
  }

  atualizar(id: number, payload: Partial<AnoSeriePayload>): Observable<AnoSerie> {
    return this.http.put<AnoSerie>(`${this.baseUrl}/${id}`, payload);
  }

  remover(id: number): Observable<void> {
    return this.http.delete<void>(`${this.baseUrl}/${id}`);
  }
}
