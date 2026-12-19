import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from 'src/environments/environment';

export type CartStatus = 'ACTIVE' | 'INACTIVE';

export interface AdminCartUser {
  uuid: string;
  email: string;
}

export interface AdminCartRow {
  uuid: string;
  status: CartStatus;

  subtotal: number;
  tax: number;
  discount: number;
  total: number;
  currency: string;

  createdAt: string;
  updatedAt: string;
  closedAt?: string | null;

  user: AdminCartUser | null;
}

export interface AdminCartDetailRow {
  uuid: string;
  quantity: number;
  unitPrice: number;
  subtotal: number;

  product: {
    uuid: string;
    name: string;
    price: number;
    stock: number;
    images?: string[];
  } | null;
}

export interface AdminCartDetailResponse extends AdminCartRow {
  cartDetails: AdminCartDetailRow[];
}

@Injectable({ providedIn: 'root' })
export class AdminCartsService {
  private readonly API = `${environment.apiUrl}/cart`;

  constructor(private http: HttpClient) {}

  // ADMIN
  getAll(): Observable<any> {
    return this.http.get(`${this.API}/all`);
  }

  // ADMIN
  getByUuid(uuid: string): Observable<any> {
    return this.http.get(`${this.API}/${uuid}`);
  }
}