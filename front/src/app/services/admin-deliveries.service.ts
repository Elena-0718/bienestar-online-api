import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from 'src/environments/environment';

export type DeliveryStatus = 'PENDING' | 'SHIPPED' | 'IN_TRANSIT' | 'DELIVERED' | 'CANCELED';

@Injectable({ providedIn: 'root' })
export class AdminDeliveriesService {
  private readonly API = `${environment.apiUrl}/deliveries`;

  constructor(private http: HttpClient) {}

  // ADMIN
  getAll(): Observable<any> {
    return this.http.get(`${this.API}/all`);
  }

  // ADMIN (y USER si aplica)
  getByUuid(uuid: string): Observable<any> {
    return this.http.get(`${this.API}/${uuid}`);
  }

  // ADMIN
  updateStatus(uuid: string, dto: { status: DeliveryStatus }): Observable<any> {
    return this.http.put(`${this.API}/${uuid}/status`, dto);
  }

  // ADMIN (crear delivery a partir de order_uuid)
  create(dto: { order_uuid: string }): Observable<any> {
    return this.http.post(`${this.API}`, dto);
  }
}