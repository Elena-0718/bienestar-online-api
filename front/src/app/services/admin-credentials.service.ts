import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from 'src/environments/environment';

@Injectable({ providedIn: 'root' })
export class AdminCredentialsService {
  private readonly API = `${environment.apiUrl}/credentials`;

  constructor(private http: HttpClient) {}

  getAll(): Observable<any> {
    return this.http.get(`${this.API}/all`);
  }

  getByUuid(uuid: string): Observable<any> {
    return this.http.get(`${this.API}/${uuid}`);
  }

  activate(uuid: string): Observable<any> {
    return this.http.put(`${this.API}/activate/${uuid}`, {});
  }

  desactivate(uuid: string): Observable<any> {
    return this.http.delete(`${this.API}/desactivate/${uuid}`);
  }

  changeRole(uuid: string, role: string): Observable<any> {
    return this.http.put(`${this.API}/change-role/${uuid}`, { role });
  }
}