import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from 'src/environments/environment';

export interface CreateProductDto {
  name: string;
  description: string;
  price: number;
  stock: number;
  categoryUuid: string;
  images?: string[];
}

export type UpdateProductDto = Partial<CreateProductDto>;

@Injectable({ providedIn: 'root' })
export class AdminProductsService {
  private readonly API = `${environment.apiUrl}/products`;

  constructor(private http: HttpClient) {}

  // Público (lista activos)
  getAll(): Observable<any> {
    return this.http.get(`${this.API}/all`);
  }

  getByUuid(uuid: string): Observable<any> {
    return this.http.get(`${this.API}/${uuid}`);
  }

  // Admin
  create(dto: CreateProductDto): Observable<any> {
    return this.http.post(`${this.API}/create`, dto);
  }

  // Admin
  update(uuid: string, dto: UpdateProductDto): Observable<any> {
    return this.http.patch(`${this.API}/update/${uuid}`, dto);
  }

  // Admin (borrado lógico)
  delete(uuid: string): Observable<any> {
    return this.http.delete(`${this.API}/delete/${uuid}`);
  }
}