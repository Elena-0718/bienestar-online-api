import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from 'src/environments/environment';

export type SubscriptionStatus = 'ACTIVE' | 'PAUSED' | 'CANCELED' | 'EXPIRED';

export interface UpdateSubscriptionStatusDto {
  status: SubscriptionStatus;
}

export interface UpdateSubscriptionDatesDto {
  endDate?: string; // YYYY-MM-DD
}

@Injectable({ providedIn: 'root' })
export class AdminSubscriptionsService {
  private readonly API = `${environment.apiUrl}/subscriptions`;

  constructor(private http: HttpClient) {}

  // ADMIN
  getAll(): Observable<any> {
    return this.http.get(`${this.API}`);
  }

  getByUuid(uuid: string): Observable<any> {
    return this.http.get(`${this.API}/${uuid}`);
  }

  /**
   * Backend: PUT /subscriptions/status/:uuid
   * Body: { status: 'ACTIVE' | 'PAUSED' | 'CANCELED' | 'EXPIRED' }
   */
  updateStatus(uuid: string, status: SubscriptionStatus): Observable<any> {
    const dto: UpdateSubscriptionStatusDto = { status };
    return this.http.put(`${this.API}/status/${uuid}`, dto);
  }

  /**
   * Backend: PUT /subscriptions/dates/:uuid
   * Body: { endDate?: 'YYYY-MM-DD' }
   */
  updateDates(uuid: string, dto: UpdateSubscriptionDatesDto): Observable<any> {
    return this.http.put(`${this.API}/dates/${uuid}`, dto);
  }
}