import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { environment } from '../../environments/environment';
import { Observable } from 'rxjs';

@Injectable({ providedIn: 'root' })
export class ProductsService {
  private apiUrl = `${environment.apiUrl}/products`;

  constructor(private http: HttpClient) { }

  // Coincide con tu Swagger: GET /api/products/all
  // src/app/services/products.service.ts
getAllProducts(): Observable<any> {
  const token = localStorage.getItem('token');
  const headers = { 'Authorization': `Bearer ${token}` };
  
  return this.http.get(`${this.apiUrl}/all`, { headers });
}

// Método para obtener las categorías desde el Backend
getCategorias(): Observable<any> {
  // Esta es la ruta que NestJS habilitó en tu consola
  return this.http.get('http://localhost:3002/api/categories');
}
}