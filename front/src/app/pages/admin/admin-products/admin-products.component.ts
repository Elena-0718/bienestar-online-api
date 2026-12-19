import { Component, OnInit } from '@angular/core';
import Swal from 'sweetalert2';
import {
  AdminProductsService,
  CreateProductDto,
  UpdateProductDto,
} from 'src/app/services/admin-products.service';
import {
  AdminCategoriesService,
  CreateCategoryDto,
} from 'src/app/services/admin-categories.service';

type ActiveFilter = 'ALL' | 'ACTIVE' | 'INACTIVE';

interface CategoryRow {
  uuid: string;
  name: string;
}

interface ProductRow {
  uuid: string;
  name: string;
  description: string;
  price: number;
  stock: number;
  isActive: boolean;
  images: string[];

  categoryUuid: string;
  categoryName: string;
}

@Component({
  selector: 'app-admin-products',
  templateUrl: './admin-products.component.html',
  styleUrls: ['./admin-products.component.scss'],
})
export class AdminProductsComponent implements OnInit {
  loading = true;

  products: ProductRow[] = [];
  filtered: ProductRow[] = [];

  categories: CategoryRow[] = [];

  searchTerm = '';
  categoryFilter: string | 'ALL' = 'ALL';
  activeFilter: ActiveFilter = 'ALL';

  constructor(
    private productsService: AdminProductsService,
    private categoriesService: AdminCategoriesService,
  ) {}

  ngOnInit(): void {
    this.bootstrap();
  }

  private bootstrap(): void {
    this.loading = true;

    this.categoriesService.getAll().subscribe({
      next: (res: any) => {
        const data = res?.data ?? res ?? [];
        const rows = Array.isArray(data) ? data : [];

        this.categories = rows.map((c: any) => ({
          uuid: c.uuid,
          name: c.name,
        }));

        this.fetchProducts();
      },
      error: (err) => {
        console.error(err);
        // Igual cargamos productos
        this.fetchProducts();
      },
    });
  }

  private fetchProducts(): void {
    this.productsService.getAll().subscribe({
      next: (res: any) => {
        const data = res?.data ?? res ?? [];
        const rows = Array.isArray(data) ? data : [];

        this.products = rows.map((p: any): ProductRow => ({
          uuid: p.uuid,
          name: p.name,
          description: p.description ?? '',
          price: Number(p.price ?? 0),
          stock: Number(p.stock ?? 0),
          isActive: (p.isActive ?? true) === true,
          images: Array.isArray(p.images) ? p.images : [],

          categoryUuid: p.category?.uuid ?? '',
          categoryName: p.category?.name ?? '',
        }));

        this.applyFilters();
        this.loading = false;
      },
      error: (err) => {
        console.error(err);
        this.loading = false;
        Swal.fire('Error', 'No se pudieron cargar productos', 'error');
      },
    });
  }

  applyFilters(): void {
    const term = (this.searchTerm || '').toLowerCase().trim();

    this.filtered = this.products.filter((p) => {
      const byTerm = !term
        ? true
        : (p.name || '').toLowerCase().includes(term) ||
          (p.uuid || '').toLowerCase().includes(term);

      const byCategory =
        this.categoryFilter === 'ALL'
          ? true
          : p.categoryUuid === this.categoryFilter;

      const byActive =
        this.activeFilter === 'ALL'
          ? true
          : this.activeFilter === 'ACTIVE'
            ? p.isActive === true
            : p.isActive === false;

      return byTerm && byCategory && byActive;
    });
  }

  onReload(): void {
    this.bootstrap();
  }

  private buildCategoryOptions(): Record<string, string> {
    return this.categories.reduce((acc: any, c: CategoryRow) => {
      acc[c.uuid] = c.name;
      return acc;
    }, {});
  }

  private parseImagesCsv(value: string): string[] {
    // Soporta: urls separadas por coma o por salto de línea
    if (!value) return [];
    return value
      .split(/[\n,]/g)
      .map((x) => x.trim())
      .filter(Boolean);
  }

  async create(): Promise<void> {
    if (!this.categories.length) {
      Swal.fire('Atención', 'Primero crea al menos 1 categoría', 'warning');
      return;
    }

    const options = this.buildCategoryOptions();

    const { value } = await Swal.fire({
      title: 'Crear producto',
      width: 900,
      html: `
        <div class="text-left">
          <label>Nombre</label>
          <input id="p-name" class="form-control mb-2" placeholder="Ej: Proteína Whey" />

          <label>Descripción</label>
          <textarea id="p-desc" class="form-control mb-2" rows="3"></textarea>

          <div class="row">
            <div class="col-md-6">
              <label>Precio</label>
              <input id="p-price" type="number" class="form-control mb-2" placeholder="0" />
            </div>
            <div class="col-md-6">
              <label>Stock</label>
              <input id="p-stock" type="number" class="form-control mb-2" placeholder="0" />
            </div>
          </div>

          <label>Imágenes (URLs separadas por coma o salto de línea)</label>
          <textarea id="p-images" class="form-control mb-2" rows="2" placeholder="https://..."></textarea>
        </div>
      `,
      input: 'select',
      inputOptions: options,
      inputPlaceholder: 'Selecciona categoría',
      showCancelButton: true,
      confirmButtonText: 'Crear',
      preConfirm: () => {
        const categoryUuid = (Swal.getInput() as unknown as HTMLSelectElement).value;

        const name = (document.getElementById('p-name') as HTMLInputElement).value.trim();
        const description = (document.getElementById('p-desc') as HTMLTextAreaElement).value.trim();
        const price = Number((document.getElementById('p-price') as HTMLInputElement).value || 0);
        const stock = Number((document.getElementById('p-stock') as HTMLInputElement).value || 0);
        const imagesCsv = (document.getElementById('p-images') as HTMLTextAreaElement).value.trim();

        if (!name) return Swal.showValidationMessage('Nombre obligatorio');
        if (!description) return Swal.showValidationMessage('Descripción obligatoria');
        if (!categoryUuid) return Swal.showValidationMessage('Selecciona una categoría');
        if (price < 0) return Swal.showValidationMessage('Precio inválido');
        if (stock < 0) return Swal.showValidationMessage('Stock inválido');

        const images = this.parseImagesCsv(imagesCsv);

        const dto: CreateProductDto = {
          name,
          description,
          price,
          stock,
          categoryUuid,
          images: images.length ? images : undefined,
        };

        return dto;
      },
    });

    if (!value) return;

    this.productsService.create(value).subscribe({
      next: () => {
        Swal.fire('OK', 'Producto creado', 'success');
        this.bootstrap();
      },
      error: (err) => {
        const msg = err?.error?.message || 'No se pudo crear el producto';
        Swal.fire('Error', msg, 'error');
      },
    });
  }

  async edit(p: ProductRow): Promise<void> {
    const options = this.buildCategoryOptions();
    const imagesCsv = (p.images || []).join('\n');

    const { value } = await Swal.fire({
      title: 'Editar producto',
      width: 900,
      html: `
        <div class="text-left">
          <label>Nombre</label>
          <input id="p-name" class="form-control mb-2" value="${p?.name || ''}" />

          <label>Descripción</label>
          <textarea id="p-desc" class="form-control mb-2" rows="3">${p?.description || ''}</textarea>

          <div class="row">
            <div class="col-md-6">
              <label>Precio</label>
              <input id="p-price" type="number" class="form-control mb-2" value="${p?.price ?? 0}" />
            </div>
            <div class="col-md-6">
              <label>Stock</label>
              <input id="p-stock" type="number" class="form-control mb-2" value="${p?.stock ?? 0}" />
            </div>
          </div>

          <label>Imágenes (URLs separadas por coma o salto de línea)</label>
          <textarea id="p-images" class="form-control mb-2" rows="2">${imagesCsv}</textarea>
        </div>
      `,
      input: 'select',
      inputOptions: options,
      inputValue: p?.categoryUuid || '',
      showCancelButton: true,
      confirmButtonText: 'Guardar',
      preConfirm: () => {
        const categoryUuid = (Swal.getInput() as unknown as HTMLSelectElement).value;

        const name = (document.getElementById('p-name') as HTMLInputElement).value.trim();
        const description = (document.getElementById('p-desc') as HTMLTextAreaElement).value.trim();
        const price = Number((document.getElementById('p-price') as HTMLInputElement).value || 0);
        const stock = Number((document.getElementById('p-stock') as HTMLInputElement).value || 0);
        const imagesCsv2 = (document.getElementById('p-images') as HTMLTextAreaElement).value.trim();

        if (!name) return Swal.showValidationMessage('Nombre obligatorio');
        if (!description) return Swal.showValidationMessage('Descripción obligatoria');
        if (!categoryUuid) return Swal.showValidationMessage('Selecciona una categoría');
        if (price < 0) return Swal.showValidationMessage('Precio inválido');
        if (stock < 0) return Swal.showValidationMessage('Stock inválido');

        const images = this.parseImagesCsv(imagesCsv2);

        const dto: UpdateProductDto = {
          name,
          description,
          price,
          stock,
          categoryUuid,
          images, // puedes mandar [] para limpiar imágenes si quieres
        };

        return dto;
      },
    });

    if (!value) return;

    this.productsService.update(p.uuid, value).subscribe({
      next: () => {
        Swal.fire('OK', 'Producto actualizado', 'success');
        this.bootstrap();
      },
      error: (err) => {
        const msg = err?.error?.message || 'No se pudo actualizar el producto';
        Swal.fire('Error', msg, 'error');
      },
    });
  }

  async remove(p: ProductRow): Promise<void> {
    const ok = await Swal.fire({
      title: '¿Eliminar producto?',
      text: 'Será borrado lógico (isActive=false)',
      icon: 'warning',
      showCancelButton: true,
      confirmButtonText: 'Sí, eliminar',
      cancelButtonText: 'Cancelar',
    });

    if (!ok.isConfirmed) return;

    this.productsService.delete(p.uuid).subscribe({
      next: () => {
        Swal.fire('OK', 'Producto eliminado', 'success');
        this.bootstrap();
      },
      error: (err) => {
        const msg = err?.error?.message || 'No se pudo eliminar el producto';
        Swal.fire('Error', msg, 'error');
      },
    });
  }
}