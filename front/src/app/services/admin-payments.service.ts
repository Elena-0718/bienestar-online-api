import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from 'src/environments/environment';

export type PaymentStatus = 'PENDING' | 'CONFIRMED' | 'REJECTED' | 'CANCELED';
export type PaymentMethod = 'CASH' | 'TRANSFER' | 'CARD' | 'PAYPAL' | 'MERCADOPAGO';

@Injectable({ providedIn: 'root' })
export class AdminPaymentsService {
  private readonly API = `${environment.apiUrl}/payments`;

  constructor(private http: HttpClient) {}

  // ADMIN
  getAll(): Observable<any> {
    return this.http.get(`${this.API}/all`);
  }

  // ADMIN + USER
  getByUuid(uuid: string): Observable<any> {
    return this.http.get(`${this.API}/${uuid}`);
  }

  // ADMIN
  confirm(uuid: string): Observable<any> {
    return this.http.put(`${this.API}/confirm/${uuid}`, {});
  }

  // ADMIN
  updateStatus(uuid: string, dto: { status: PaymentStatus }): Observable<any> {
    return this.http.put(`${this.API}/update-status/${uuid}`, dto);
  }

  // ADMIN (marcar rejected)
  deleteFail(uuid: string): Observable<any> {
    return this.http.delete(`${this.API}/delete/${uuid}`);
  }
}