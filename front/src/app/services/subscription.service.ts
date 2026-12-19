import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class SubscriptionService {
  // Ajusta la URL según tu configuración de entorno
  private readonly API_URL = 'http://localhost:3002/api/subscriptions';

  constructor(private http: HttpClient) {}

  /**
   * Obtiene todas las suscripciones (para el historial)
   * Basado en GET /api/subscriptions
   */
  getMySubscriptions(): Observable<any[]> {
    return this.http.get<any[]>(this.API_URL);
  }

  /**
   * Obtiene una suscripción específica por UUID
   * Basado en GET /api/subscriptions/{uuid}
   */
  getSubscriptionByUuid(uuid: string): Observable<any> {
    return this.http.get<any>(`${this.API_URL}/${uuid}`);
  }

  /**
   * NOTA: Para obtener "la suscripción activa", puedes filtrar el 
   * resultado de getMySubscriptions o crear un endpoint específico 
   * en tu backend si aún no existe uno para /me.
   */
}