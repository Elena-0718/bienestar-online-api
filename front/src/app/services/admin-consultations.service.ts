import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { environment } from 'src/environments/environment';
import { Observable } from 'rxjs';

@Injectable({ providedIn: 'root' })
export class AdminConsultationsService {
  private readonly API = `${environment.apiUrl}/consultations`;

  constructor(private http: HttpClient) {}

  getAll(): Observable<any> {
    return this.http.get(`${this.API}/admin/all`);
  }

  update(uuid: string, dto: any): Observable<any> {
    return this.http.patch(`${this.API}/admin/${uuid}`, dto);
  }

  cancel(uuid: string): Observable<any> {
    return this.http.patch(`${this.API}/admin/${uuid}/cancel`, {});
  }
}