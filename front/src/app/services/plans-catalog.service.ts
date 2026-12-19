import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, map } from 'rxjs';
import { environment } from 'src/environments/environment';
import { PLANS_CONFIG } from '../data/plans-catalog.data';

@Injectable({
  providedIn: 'root'
})
export class PlansCatalogService {
  // Usamos la ruta activa para evitar el error 403 de administrador
  private API_URL = `${environment.apiUrl}/plans/active`; 

  constructor(private http: HttpClient) {}

  /**
   * Retorna los planes REALES desde la Base de Datos (NestJS)
   */
  getPlans(): Observable<any[]> {
    return this.http.get<any[]>(this.API_URL).pipe(
      map(response => {
        // 1. Extraemos el array sin importar si viene envuelto en .data o directo
        const plansArray = Array.isArray(response) ? response : (response as any).data || [];
        
        return plansArray
          .filter((plan: any) => plan.type !== 'FREE') 
          .map((plan: any) => {
            // 2. BUSCAMOS LA CONFIGURACIÓN VISUAL
            // Usamos el 'type' del backend (ej: 'NUTRITION') para traer iconos y colores
            const visualConfig = PLANS_CONFIG[plan.type] || {};

            return {
              ...plan,
              ...visualConfig,
              // 3. REFUERZO DE TIPO DE DATO
              // Forzamos que el precio sea un número puro para evitar el error 400 en NestJS
              price: Number(plan.price), 
              // Aseguramos que el uuid exista (NestJS suele usar 'uuid' o 'id')
              uuid: plan.uuid || plan.id 
            };
          });
      })
    );
  }

  /**
   * Consultar estado de un pago por UUID
   */
  getPaymentStatus(uuid: string): Observable<any> {
    return this.http.get(`${environment.apiUrl}/payments/${uuid}`);
  }
}