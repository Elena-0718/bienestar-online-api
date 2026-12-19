import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';

@Injectable({ providedIn: 'root' })
export class ConsultationService {
  private readonly API_URL = `${environment.apiUrl}/consultations`;

  constructor(private http: HttpClient) {}

  createConsultation(dto: any): Observable<any> {
    return this.http.post(`${this.API_URL}`, dto);
  }

  getMyConsultations(): Observable<any> {
    return this.http.get<any>(`${this.API_URL}/me`);
  }

  getConsultationDetail(uuid: string): Observable<any> {
    return this.http.get<any>(`${this.API_URL}/${uuid}`);
  }

  getConsultationsByProfessional(professionalUuid: string): Observable<any> {
    return this.http.get<any>(`${this.API_URL}/professional/${professionalUuid}`);
  }

  updateConsultation(uuid: string, dto: any): Observable<any> {
    return this.http.patch<any>(`${this.API_URL}/${uuid}`, dto);
  }

  deleteConsultation(uuid: string): Observable<any> {
    return this.http.delete<any>(`${this.API_URL}/${uuid}`);
  }

  // ✅ JOIN para entrar a la reunión desde la app (USER o PROFESIONAL)
  joinConsultation(uuid: string): Observable<any> {
    return this.http.get<any>(`${this.API_URL}/${uuid}/join`);
  }
}