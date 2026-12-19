import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router'; // Añadido Router
import { PaymentService } from 'src/app/services/payment.service';
import { HttpClient, HttpHeaders } from '@angular/common/http';

@Component({
  selector: 'app-payment-detail',
  templateUrl: './payment-detail.component.html',
  styleUrls: ['./payment-detail.component.scss']
})
export class PaymentDetailComponent implements OnInit {
  payment: any = null;
  loading: boolean = true;
  esProducto: boolean = false; // Bandera para diferenciar el mensaje
  private readonly BASE_URL = 'http://localhost:3002/api';

  constructor(
    private route: ActivatedRoute,
    private router: Router, // Inyectado para navegación
    private paymentService: PaymentService,
    private http: HttpClient 
  ) {}

  ngOnInit(): void {
    const uuid = this.route.snapshot.paramMap.get('uuid');
    if (uuid) {
      this.fetchPaymentData(uuid);
    }
  }

  fetchPaymentData(uuid: string): void {
    this.loading = true;
    
    // 1. Intentamos cargar desde Pagos (Mantiene compatibilidad con Planes)
    this.paymentService.getPaymentById(uuid).subscribe({
      next: (res: any) => {
        this.payment = res?.data || res; // Extraemos de .data si existe
        this.verificarTipoCompra();
        this.loading = false;
      },
      error: (err) => {
        // 2. Si da 404, significa que el UUID es de una Orden (Productos)
        if (err.status === 404) {
          console.warn('Pago no encontrado, intentando cargar información de la Orden...');
          this.fetchOrderAsFallback(uuid);
        } else {
          console.error('Error al cargar pago:', err);
          this.loading = false;
        }
      }
    });
  }

  private fetchOrderAsFallback(uuid: string): void {
    const token = localStorage.getItem('token');
    const headers = new HttpHeaders({ 'Authorization': `Bearer ${token}` });

    this.http.get(`${this.BASE_URL}/orders/${uuid}`, { headers }).subscribe({
      next: (res: any) => {
        this.payment = res?.data || res;
        this.esProducto = true; // Si cae aquí, es una compra de la tienda
        this.loading = false;
      },
      error: (err) => {
        console.error('Error definitivo: Ni pago ni orden encontrados.', err);
        this.loading = false;
      }
    });
  }

  private verificarTipoCompra(): void {
    // Detectamos si es producto basándonos en la estructura de la orden
    this.esProducto = !!(this.payment?.deliveryCost || this.payment?.iva || this.payment?.order_details);
  }

  // Navegación al historial de órdenes REAL
  irAlHistorial(): void {
    // Ajustado a la nueva ruta de historial de compras
    this.router.navigate(['/mis-pedidos']); 
  }
}