import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from 'src/environments/environment';

export type ProfessionalType = 'NUTRITIONIST' | 'SPORTS_DOCTOR';

export interface UserProfessionalRow {
  uuid: string;
  type: ProfessionalType;
  professionalTitle: string;
  licenseNumber?: string | null;
  yearsOfExperience?: number;
  bio?: string | null;
  photoUrl?: string | null;

  // para user NO necesitas isApproved/isActive porque backend ya filtra,
  // pero si vienen, no estorban
  isApproved?: boolean;
  isActive?: boolean;

  user?: {
    uuid: string;
    email?: string;
    fullName?: string;
  };
}

@Injectable({ providedIn: 'root' })
export class UserProfessionalsService {
  private readonly API = `${environment.apiUrl}/professionals`;

  constructor(private http: HttpClient) {}

  // USER list (backend ya filtra aprobados + activos)
  getAll(): Observable<any> {
    return this.http.get(`${this.API}`);
  }

  // USER detail
  getByUuid(uuid: string): Observable<any> {
    return this.http.get(`${this.API}/${uuid}`);
  }
}