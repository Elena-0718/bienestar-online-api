import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { ProductsService } from '../../services/products.service';
import { CartService } from '../../services/cart.service';

@Component({
  selector: 'app-productos',
  templateUrl: './productos.component.html',
  styleUrls: []
})
export class ProductosComponent implements OnInit {
  public productos: any[] = [];          
  public productosFiltrados: any[] = []; 
  public categorias: any[] = [];   
  
  public categoriaSeleccionada: string = 'todos'; 
  public textoBusqueda: string = '';
  
  public totalItems: number = 0;

  constructor(
    private productsService: ProductsService,
    public cartService: CartService, // Cambiado a public para acceder desde el HTML si es necesario
    private cd: ChangeDetectorRef 
  ) { }

  ngOnInit(): void {
    this.cargarProductos();
    this.cargarCategorias();
    
    // Escuchar constantemente cambios en el carrito
    this.cartService.cart$.subscribe(items => {
      // Sumamos todas las cantidades para mostrar el total real en el botón naranja
      this.totalItems = items.reduce((acc, item) => acc + (item.quantity || 1), 0);
      this.cd.detectChanges();
    });
  }

  cargarCategorias(): void {
    this.productsService.getCategorias().subscribe({
      next: (res) => {
        this.categorias = res.data || res;
        this.cd.detectChanges();
      },
      error: (err) => console.error('Error al cargar categorías:', err)
    });
  }

  cargarProductos(): void {
    this.productsService.getAllProducts().subscribe({
      next: (res) => {
        const dataRaw = res.data || res;
        
        this.productos = dataRaw.map((p: any) => {
          let imagenFinal = 'assets/img/theme/team-1-800x800.jpg';

          if (p.images && p.images.length > 0) {
            const rawName = p.images[0].trim();
            const imgName = rawName.startsWith('http') ? rawName.split('/').pop() : rawName;
            imagenFinal = `http://localhost:3002/upload/products/${imgName}`;
          }
          
          return { ...p, fotoVisible: imagenFinal };
        });

        this.productosFiltrados = [...this.productos];
        this.cd.detectChanges();
      },
      error: (err) => console.error('Error al cargar productos:', err)
    });
  }

  filtrarPorCategoria(valor: string): void {
    this.categoriaSeleccionada = valor; 
    this.textoBusqueda = ''; 

    if (valor === 'todos') {
      this.productosFiltrados = [...this.productos];
    } else {
      this.productosFiltrados = this.productos.filter(p => {
        const slugProducto = p.category?.slug || p.categorySlug;
        return slugProducto === valor;
      });
    }
    this.cd.detectChanges();
  }

  buscarProducto(event: any): void {
    const texto = event.target.value.toLowerCase();
    this.textoBusqueda = texto;
    this.categoriaSeleccionada = 'todos'; 

    this.productosFiltrados = this.productos.filter(p => 
      p.name.toLowerCase().includes(texto) || 
      p.description.toLowerCase().includes(texto)
    );
    this.cd.detectChanges();
  }

  // AJUSTADO: Ahora permite agregar múltiples veces sin alertas
  agregarAlCarrito(producto: any) {
    this.cartService.addToCart(producto);
    console.log('✅ Producto procesado:', producto.name);
    this.cd.detectChanges(); 
  }
}