import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from 'src/environments/environment';

export interface CreateCategoryDto {
  name: string;
  description?: string;
}

export type UpdateCategoryDto = Partial<CreateCategoryDto>;

@Injectable({ providedIn: 'root' })
export class AdminCategoriesService {
  private readonly API = `${environment.apiUrl}/categories`;

  constructor(private http: HttpClient) {}

  // Público
  getAll(): Observable<any> {
    return this.http.get(`${this.API}`);
  }

  getByUuid(uuid: string): Observable<any> {
    return this.http.get(`${this.API}/${uuid}`);
  }

  // Admin
  create(dto: CreateCategoryDto): Observable<any> {
    return this.http.post(`${this.API}`, dto);
  }

  // Admin
  update(uuid: string, dto: UpdateCategoryDto): Observable<any> {
    return this.http.patch(`${this.API}/${uuid}`, dto);
  }

  // Admin
  delete(uuid: string): Observable<any> {
    return this.http.delete(`${this.API}/${uuid}`);
  }
}