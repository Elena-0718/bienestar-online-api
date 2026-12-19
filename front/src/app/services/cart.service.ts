import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class CartService {
  private cartItems: any[] = [];
  private _cart = new BehaviorSubject<any[]>([]);
  cart$ = this._cart.asObservable();

  constructor() {}

  // Añadir producto al carrito o incrementar cantidad
  addToCart(product: any) {
    // Buscamos si el producto ya existe en el carrito por su uuid
    const index = this.cartItems.findIndex(item => item.uuid === product.uuid);

    if (index !== -1) {
      // Si ya existe, verificamos el stock disponible antes de aumentar
      if (this.cartItems[index].quantity < product.stock) {
        this.cartItems[index].quantity += 1;
      } else {
        console.warn('No hay más stock disponible para este producto.');
      }
    } else {
      // Si es nuevo, lo agregamos con cantidad inicial de 1
      // Usamos el spread operator (...) para no modificar el objeto original
      this.cartItems.push({ ...product, quantity: 1 });
    }

    this.notify();
  }

  // Actualizar la lista completa (útil para el componente de carrito)
  updateItems(items: any[]) {
    this.cartItems = items;
    this.notify();
  }

  getCartItems() {
    return this.cartItems;
  }

  getCartCount() {
    // Ahora el conteo debe ser la suma de todas las cantidades
    return this.cartItems.reduce((acc, item) => acc + item.quantity, 0);
  }

  clearCart() {
    this.cartItems = [];
    this.notify();
  }

  // Método privado para refrescar el observable
  private notify() {
    this._cart.next([...this.cartItems]);
  }
}