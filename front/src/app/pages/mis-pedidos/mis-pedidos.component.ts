import { Component, OnInit } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';

@Component({
  selector: 'app-mis-pedidos',
  templateUrl: './mis-pedidos.component.html',
  styleUrls: ['./mis-pedidos.component.scss']
})
export class MisPedidosComponent implements OnInit {
  public ordenes: any[] = [];
  public loading: boolean = true;
  private readonly BASE_URL = 'http://localhost:3002/api';

  constructor(private http: HttpClient) { }

  ngOnInit(): void {
    this.obtenerHistorial();
  }

  obtenerHistorial(): void {
    const token = localStorage.getItem('token');
    const headers = new HttpHeaders({ 'Authorization': `Bearer ${token}` });

    this.loading = true;
    // Consumo del endpoint que ya tienes en el backend
    this.http.get(`${this.BASE_URL}/orders/my-orders`, { headers }).subscribe({
      next: (res: any) => {
        // Extraemos la data (viendo que tus respuestas suelen venir envueltas en .data)
        this.ordenes = res?.data || res;
        this.loading = false;
      },
      error: (err) => {
        console.error('Error al cargar el historial:', err);
        this.loading = false;
      }
    });
  }
}