import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from 'src/environments/environment';

@Injectable({
  providedIn: 'root'
})
export class ProgressService {
  private apiUrl = `${environment.apiUrl}/progress`;

  constructor(private http: HttpClient) {}

  /**
   * Obtiene el historial de estadísticas del usuario (GET)
   * Ruta: /api/progress/stats/{userUuid}
   */
  getStats(userUuid: string): Observable<any> {
    // Al ser un GET, usualmente el interceptor ya maneja el token, 
    // pero puedes agregarlo manualmente si es necesario.
    return this.http.get<any>(`${this.apiUrl}/stats/${userUuid}`);
  }

  /**
   * Crea un nuevo registro de progreso (POST)
   * Ruta: /api/progress/{userUuid}
   */
  createProgress(payload: any): Observable<any> {
    // 1. Extraemos el user_uuid del payload para la URL dinámica
    const userUuid = payload.user_uuid;

    // 2. Preparamos las cabeceras con el Token de sesión
    // Esto soluciona el error 403 Forbidden que bloquea la creación
    const token = localStorage.getItem('token'); 
    const headers = new HttpHeaders({
      'Authorization': `Bearer ${token}`,
      'Content-Type': 'application/json'
    });

    // 3. Ejecutamos el POST a la ruta exacta que espera tu backend
    // Estructura: http://localhost:3002/api/progress/3682b005-7b96-47e1-a4f5-a141b2565afa
    return this.http.post<any>(`${this.apiUrl}/${userUuid}`, payload, { headers });
  }
}