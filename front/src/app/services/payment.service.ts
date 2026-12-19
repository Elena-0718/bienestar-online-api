import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from 'src/environments/environment';

@Injectable({
  providedIn: 'root'
})
export class PaymentService {
  private apiUrl = `${environment.apiUrl}/payments`;

  constructor(private http: HttpClient) {}

  /**
   * REGISTRAR PAGO (User)
   * Enviamos el plan_uuid y el total. El user_uuid se extraerá 
   * automáticamente del Token en el Backend gracias al ajuste en el Guard.
   */
  checkout(planUuid: string, price: number): Observable<any> {
    const token = localStorage.getItem('token'); 

    const headers = new HttpHeaders({
      'Authorization': `Bearer ${token}`
    });

    // IMPORTANTE: Quitamos user_uuid de aquí porque el Backend 
    // ahora lo extrae del Token y prohibe enviarlo en el body (Error 400).
    const body = {
      plan_uuid: planUuid,
      total: Number(price), // Aseguramos que sea número
      method: 'TRANSFER'
    };
    
    return this.http.post(`${this.apiUrl}/checkout`, body, { headers });
  }

  /**
   * OBTENER PAGO POR ID
   */
  getPaymentById(uuid: string): Observable<any> {
    const token = localStorage.getItem('token');
    const headers = new HttpHeaders({ 'Authorization': `Bearer ${token}` });
    return this.http.get<any>(`${this.apiUrl}/${uuid}`, { headers });
  }

  /**
   * OBTENER TODOS LOS PAGOS (Admin)
   */
  getAllPayments(): Observable<any[]> {
    const token = localStorage.getItem('token');
    const headers = new HttpHeaders({ 'Authorization': `Bearer ${token}` });
    return this.http.get<any[]>(`${this.apiUrl}/all`, { headers });
  }

  /**
   * CONFIRMAR PAGO (Admin)
   */
  confirmPayment(uuid: string): Observable<any> {
    const token = localStorage.getItem('token');
    const headers = new HttpHeaders({ 'Authorization': `Bearer ${token}` });
    return this.http.put(`${this.apiUrl}/confirm/${uuid}`, {}, { headers });
  }
}