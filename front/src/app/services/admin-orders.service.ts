import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from 'src/environments/environment';

export type OrderStatus = 'CREATED' | 'PAID' | 'SHIPPED' | 'DELIVERED' | 'CANCELED';

@Injectable({ providedIn: 'root' })
export class AdminOrdersService {
  private readonly API = `${environment.apiUrl}/orders`;

  constructor(private http: HttpClient) {}

  // ADMIN
  getAll(): Observable<any> {
    return this.http.get(`${this.API}`);
  }

  // ADMIN (y también lo usa el admin para ver detalle)
  getByUuid(uuid: string): Observable<any> {
    return this.http.get(`${this.API}/${uuid}`);
  }

  // ADMIN
  updateStatus(uuid: string, dto: { status: OrderStatus }): Observable<any> {
    return this.http.patch(`${this.API}/${uuid}/status`, dto);
  }

  // ADMIN (cancelar)
  cancel(uuid: string): Observable<any> {
    return this.http.delete(`${this.API}/${uuid}`);
  }
}