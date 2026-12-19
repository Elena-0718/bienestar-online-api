import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from 'src/environments/environment';

@Injectable({ providedIn: 'root' })
export class AdminOrderDetailsService {
  private readonly API = `${environment.apiUrl}/order-details`;

  constructor(private http: HttpClient) {}

  // ADMIN - ver detalles de una orden
  getAdminDetails(orderUuid: string): Observable<any> {
    return this.http.get(`${this.API}/admin/${orderUuid}`);
  }
}