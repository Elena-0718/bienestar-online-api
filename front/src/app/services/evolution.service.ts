import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from 'src/environments/environment';

@Injectable({
  providedIn: 'root'
})
export class EvolutionService {
  private readonly URL = `${environment.apiUrl}/progress`;

  constructor(private http: HttpClient) {}

  /**
   * Historial / stats del usuario
   * Swagger: GET /api/progress/stats/{userUuid}
   */
  getHistory(userUuid: string): Observable<any> {
    return this.http.get<any>(`${this.URL}/stats/${userUuid}`);
  }

  /**
   * Crear nuevo registro de progreso
   * Swagger: POST /api/progress/{userUuid}
   */
  createRecord(userUuid: string, payload: any): Observable<any> {
    // Si tu interceptor ya agrega token, esto igual no molesta.
    // Pero si NO lo agrega, esto evita el 403.
    const token = localStorage.getItem('token');
    const headers = token
      ? new HttpHeaders({ Authorization: `Bearer ${token}` })
      : undefined;

    return this.http.post<any>(`${this.URL}/${userUuid}`, payload, { headers });
  }
}