import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from 'src/environments/environment';

export type ProfessionalType = 'NUTRITIONIST' | 'SPORTS_DOCTOR';

export interface AdminProfessionalRow {
  uuid: string;
  type: ProfessionalType;
  professionalTitle: string;
  licenseNumber?: string | null;
  yearsOfExperience?: number;
  bio?: string | null;
  photoUrl?: string | null;
  isApproved: boolean;
  isActive: boolean;
  createdAt?: string;
  updatedAt?: string;

  user?: {
    uuid: string;
    email?: string;
    fullName?: string;
  };
}

export interface AdminCreateProfessionalDto {
  userUuid: string;
  type: ProfessionalType;
  professionalTitle: string;
  licenseNumber?: string;
  yearsOfExperience?: number;
  bio?: string;
  photoUrl?: string;
}

@Injectable({ providedIn: 'root' })
export class AdminProfessionalsService {
  private readonly API = `${environment.apiUrl}/professionals`;

  constructor(private http: HttpClient) {}

  // ADMIN list
  getAll(): Observable<any> {
    return this.http.get(`${this.API}`);
  }

  // ADMIN detail
  getByUuid(uuid: string): Observable<any> {
    return this.http.get(`${this.API}/${uuid}`);
  }

  // ADMIN create (nuevo endpoint recomendado: POST /professionals/admin)
  create(dto: AdminCreateProfessionalDto): Observable<any> {
    return this.http.post(`${this.API}/admin`, dto);
  }

  // ADMIN approve/disapprove
  approve(uuid: string, isApproved: boolean): Observable<any> {
    return this.http.patch(`${this.API}/${uuid}/approve`, { isApproved });
  }

  // ADMIN deactivate
  deactivate(uuid: string): Observable<any> {
    return this.http.patch(`${this.API}/${uuid}/deactivate`, {});
  }

  // ADMIN delete
  remove(uuid: string): Observable<any> {
    return this.http.delete(`${this.API}/${uuid}`);
  }
}