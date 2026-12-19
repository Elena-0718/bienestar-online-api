import { Component, OnInit } from '@angular/core';
import Swal from 'sweetalert2';
import {
  AdminCategoriesService,
  CreateCategoryDto,
  UpdateCategoryDto,
} from 'src/app/services/admin-categories.service';

interface CategoryRow {
  uuid: string;
  name: string;
  description?: string | null;
}

@Component({
  selector: 'app-admin-categories',
  templateUrl: './admin-categories.component.html',
  styleUrls: ['./admin-categories.component.scss'],
})
export class AdminCategoriesComponent implements OnInit {
  loading = true;

  categories: CategoryRow[] = [];
  filtered: CategoryRow[] = [];

  searchTerm = '';

  constructor(private categoriesService: AdminCategoriesService) {}

  ngOnInit(): void {
    this.fetch();
  }

  fetch(): void {
    this.loading = true;

    this.categoriesService.getAll().subscribe({
      next: (res: any) => {
        const data = res?.data ?? res ?? [];
        const rows = Array.isArray(data) ? data : [];

        this.categories = rows.map((c: any) => ({
          uuid: c.uuid,
          name: c.name,
          description: c.description ?? null,
        }));

        this.applyFilters();
        this.loading = false;
      },
      error: (err) => {
        console.error(err);
        this.loading = false;
        Swal.fire('Error', 'No se pudieron cargar categorías', 'error');
      },
    });
  }

  applyFilters(): void {
    const term = (this.searchTerm || '').toLowerCase().trim();
    this.filtered = this.categories.filter((c) => {
      if (!term) return true;
      return (
        (c.name || '').toLowerCase().includes(term) ||
        (c.uuid || '').toLowerCase().includes(term)
      );
    });
  }

  onReload(): void {
    this.fetch();
  }

  async create(): Promise<void> {
    const { value } = await Swal.fire({
      title: 'Crear categoría',
      width: 800,
      html: `
        <div class="text-left">
          <label>Nombre</label>
          <input id="cat-name" class="form-control mb-2" placeholder="Ej: Suplementos" />

          <label>Descripción (opcional)</label>
          <textarea id="cat-desc" class="form-control" rows="2" placeholder="..."></textarea>
        </div>
      `,
      showCancelButton: true,
      confirmButtonText: 'Crear',
      preConfirm: () => {
        const name = (document.getElementById('cat-name') as HTMLInputElement)?.value?.trim();
        const description = (document.getElementById('cat-desc') as HTMLTextAreaElement)?.value?.trim();

        if (!name) {
          Swal.showValidationMessage('El nombre es obligatorio');
          return;
        }

        const dto: CreateCategoryDto = {
          name,
          description: description || undefined,
        };

        return dto;
      },
    });

    if (!value) return;

    this.categoriesService.create(value).subscribe({
      next: () => {
        Swal.fire('OK', 'Categoría creada', 'success');
        this.fetch();
      },
      error: (err) => {
        const msg = err?.error?.message || 'No se pudo crear la categoría';
        Swal.fire('Error', msg, 'error');
      },
    });
  }

  async edit(cat: CategoryRow): Promise<void> {
    const { value } = await Swal.fire({
      title: 'Editar categoría',
      width: 800,
      html: `
        <div class="text-left">
          <label>Nombre</label>
          <input id="cat-name" class="form-control mb-2" value="${cat?.name || ''}" />

          <label>Descripción (opcional)</label>
          <textarea id="cat-desc" class="form-control" rows="2">${cat?.description || ''}</textarea>
        </div>
      `,
      showCancelButton: true,
      confirmButtonText: 'Guardar',
      preConfirm: () => {
        const name = (document.getElementById('cat-name') as HTMLInputElement)?.value?.trim();
        const description = (document.getElementById('cat-desc') as HTMLTextAreaElement)?.value?.trim();

        if (!name) {
          Swal.showValidationMessage('El nombre es obligatorio');
          return;
        }

        const dto: UpdateCategoryDto = {
          name,
          description: description || undefined,
        };

        return dto;
      },
    });

    if (!value) return;

    this.categoriesService.update(cat.uuid, value).subscribe({
      next: () => {
        Swal.fire('OK', 'Categoría actualizada', 'success');
        this.fetch();
      },
      error: (err) => {
        const msg = err?.error?.message || 'No se pudo actualizar la categoría';
        Swal.fire('Error', msg, 'error');
      },
    });
  }

  async remove(cat: CategoryRow): Promise<void> {
    const ok = await Swal.fire({
      title: '¿Eliminar categoría?',
      text: 'Esta acción no se puede deshacer',
      icon: 'warning',
      showCancelButton: true,
      confirmButtonText: 'Sí, eliminar',
      cancelButtonText: 'Cancelar',
    });

    if (!ok.isConfirmed) return;

    this.categoriesService.delete(cat.uuid).subscribe({
      next: () => {
        Swal.fire('OK', 'Categoría eliminada', 'success');
        this.fetch();
      },
      error: (err) => {
        const msg = err?.error?.message || 'No se pudo eliminar la categoría';
        Swal.fire('Error', msg, 'error');
      },
    });
  }
}