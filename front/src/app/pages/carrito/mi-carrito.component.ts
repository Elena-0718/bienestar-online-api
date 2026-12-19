import { Component, OnInit } from '@angular/core';
import { CartService } from 'src/app/services/cart.service';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Router } from '@angular/router';
import Swal from 'sweetalert2'; // ✅ Importación de SweetAlert2

@Component({
  selector: 'app-mi-carrito',
  templateUrl: './mi-carrito.component.html',
  styleUrls: ['./mi-carrito.component.scss']
})
export class MiCarritoComponent implements OnInit {
  public items: any[] = [];
  public loading: boolean = false;
  public subtotal: number = 0;
  public iva: number = 0;
  public deliveryCost: number = 4000; 
  public total: number = 0;

  private readonly BASE_URL = 'http://localhost:3002/api';

  constructor(
    private cartService: CartService,
    private http: HttpClient,
    private router: Router
  ) { }

  ngOnInit(): void {
    this.cargarCarrito();
  }

  cargarCarrito(): void {
    this.items = this.cartService.getCartItems();
    this.actualizarCalculos();
  }

  actualizarCalculos(): void {
    this.subtotal = this.items.reduce((acc, item) => acc + (Number(item.price) * item.quantity), 0);
    this.iva = this.subtotal * 0.19; 
    this.total = this.subtotal + this.iva + this.deliveryCost;
  }

  async procesarCompra() {
    if (this.items.length === 0) {
      Swal.fire('Carrito vacío', 'Agrega productos antes de continuar.', 'warning');
      return;
    }

    const token = localStorage.getItem('token'); 
    if (!token) {
      Swal.fire('Atención', 'Debes iniciar sesión para completar tu compra.', 'info');
      this.router.navigate(['/login']);
      return;
    }

    // 🔧 MODAL DE CONFIRMACIÓN DE ENVÍO
    const { value: shippingData } = await Swal.fire({
      title: 'Confirmar datos de entrega',
      html: `
        <input id="swal-address" class="swal2-input" placeholder="Dirección de entrega">
        <input id="swal-phone" class="swal2-input" placeholder="Teléfono de contacto">
      `,
      focusConfirm: false,
      showCancelButton: true,
      confirmButtonText: 'Confirmar y Pedir',
      cancelButtonText: 'Cancelar',
      preConfirm: () => {
        const address = (document.getElementById('swal-address') as HTMLInputElement).value;
        const phone = (document.getElementById('swal-phone') as HTMLInputElement).value;
        if (!address || !phone) {
          Swal.showValidationMessage('Por favor ingresa ambos campos');
        }
        return { shippingAddress: address, shippingPhone: phone };
      }
    });

    if (!shippingData) return; // Si el usuario cancela, no hace nada.

    this.loading = true;
    const headers = new HttpHeaders({ 'Authorization': `Bearer ${token}` });

    try {
      // PASO 1: Sincronización
      for (const item of this.items) {
        const body = { product_uuid: item.uuid, quantity: item.quantity };
        await this.http.post(`${this.BASE_URL}/cart-details/add-product`, body, { headers }).toPromise();
      }

      // PASO 2: Crear la Orden (Ahora enviando los datos de envío)
      const orderBody = {
        items: this.items.map(i => ({ product_uuid: i.uuid, quantity: i.quantity })),
        shippingAddress: shippingData.shippingAddress,
        shippingPhone: shippingData.shippingPhone
      };

      const orderRes: any = await this.http.post(`${this.BASE_URL}/orders`, orderBody, { headers }).toPromise();
      
      const orderUuid = orderRes?.data?.uuid || orderRes?.uuid || orderRes?.order?.uuid;

      if (!orderUuid) {
        throw new Error('No se encontró el ID de la orden en la respuesta.');
      }

      // PASO 3: Registro de pago (Opcional)
      try {
        const paymentBody = { order_uuid: orderUuid, method: 'TRANSFER' };
        await this.http.post(`${this.BASE_URL}/payments/checkout`, paymentBody, { headers }).toPromise();
      } catch (payError) {
        console.warn('Pago no registrado, pero orden lista.', payError);
      }

      // PASO 4: ÉXITO TOTAL
      this.cartService.clearCart(); 
      this.loading = false;
      
      Swal.fire({
        icon: 'success',
        title: '¡Pedido realizado!',
        text: 'Redirigiendo a los detalles de pago...',
        timer: 2000,
        showConfirmButton: false
      });

      this.router.navigate(['/payment-detail', orderUuid]);

    } catch (error: any) {
      this.loading = false;
      console.error('Error en procesarCompra:', error);
      Swal.fire('Error', error.error?.message || error.message || 'Error al procesar la compra.', 'error');
    }
  }

  cambiarCantidad(index: number, delta: number): void {
    const item = this.items[index];
    const nueva = item.quantity + delta;
    if (nueva > 0 && (item.stock ? nueva <= item.stock : true)) {
      item.quantity = nueva;
      this.actualizarCalculos();
      this.cartService.updateItems(this.items);
    }
  }

  eliminarItem(index: number): void {
    Swal.fire({
      title: '¿Eliminar producto?',
      text: "Se quitará del carrito",
      icon: 'warning',
      showCancelButton: true,
      confirmButtonText: 'Sí, eliminar',
      cancelButtonText: 'Cancelar'
    }).then((result) => {
      if (result.isConfirmed) {
        this.items.splice(index, 1);
        this.actualizarCalculos();
        this.cartService.updateItems(this.items); 
      }
    });
  }
}