import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from 'src/environments/environment';

export type PlanType = 'FREE' | 'NUTRITION' | 'FITNESS' | 'BIENESTAR';

export interface CreatePlanPayload {
  name: string;
  type: PlanType;
  price: number;
  nutritionConsultations: number;
  fitnessConsultations: number;
  hasLibraryAccess: boolean;
  isActive?: boolean;
}

export type UpdatePlanPayload = Partial<CreatePlanPayload>;

@Injectable({ providedIn: 'root' })
export class AdminPlansService {
  private readonly API = `${environment.apiUrl}/plans`;

  constructor(private http: HttpClient) {}

  // ADMIN
  getAll(): Observable<any> {
    return this.http.get(`${this.API}`);
  }

  // Público
  getActive(): Observable<any> {
    return this.http.get(`${this.API}/active`);
  }

  getByUuid(uuid: string): Observable<any> {
    return this.http.get(`${this.API}/${uuid}`);
  }

  create(dto: CreatePlanPayload): Observable<any> {
    return this.http.post(`${this.API}`, dto);
  }

  update(uuid: string, dto: UpdatePlanPayload): Observable<any> {
    return this.http.patch(`${this.API}/${uuid}`, dto);
  }

  deactivate(uuid: string): Observable<any> {
    return this.http.delete(`${this.API}/${uuid}`);
  }
}