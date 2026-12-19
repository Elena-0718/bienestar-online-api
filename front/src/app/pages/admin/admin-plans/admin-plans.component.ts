import { Component, OnInit } from '@angular/core';
import Swal from 'sweetalert2';
import {
  AdminPlansService,
  PlanType,
  CreatePlanPayload,
  UpdatePlanPayload,
} from 'src/app/services/admin-plans.service';

interface PlanRow {
  uuid: string;
  name: string;
  type: PlanType;
  price: number;
  nutritionConsultations: number;
  fitnessConsultations: number;
  hasLibraryAccess: boolean;
  isActive: boolean;
}

@Component({
  selector: 'app-admin-plans',
  templateUrl: './admin-plans.component.html',
  styleUrls: ['./admin-plans.component.scss'],
})
export class AdminPlansComponent implements OnInit {
  loading = true;
  plans: PlanRow[] = [];

  planTypes: PlanType[] = ['FREE', 'NUTRITION', 'FITNESS', 'BIENESTAR'];

  constructor(private plansService: AdminPlansService) {}

  ngOnInit(): void {
    this.fetch();
  }

  fetch(): void {
    this.loading = true;
    this.plansService.getAll().subscribe({
      next: (res: any) => {
        const data = res?.data ?? res ?? [];
        const rows = Array.isArray(data) ? data : [];
        this.plans = rows.map((p: any) => ({
          uuid: p.uuid,
          name: p.name,
          type: p.type,
          price: Number(p.price ?? 0),
          nutritionConsultations: Number(p.nutritionConsultations ?? 0),
          fitnessConsultations: Number(p.fitnessConsultations ?? 0),
          hasLibraryAccess: (p.hasLibraryAccess ?? false) === true,
          isActive: (p.isActive ?? true) === true,
        }));
        this.loading = false;
      },
      error: (err) => {
        console.error(err);
        this.loading = false;
        Swal.fire('Error', 'No se pudieron cargar los planes', 'error');
      },
    });
  }

  async createPlan(): Promise<void> {
    const { value: form } = await Swal.fire({
      title: 'Crear Plan',
      width: 800,
      html: `
        <div class="text-left">
          <label>Nombre</label>
          <input id="name" class="form-control mb-2" placeholder="Plan Bienestar">

          <label>Tipo</label>
          <select id="type" class="form-control mb-2">
            ${this.planTypes.map(t => `<option value="${t}">${t}</option>`).join('')}
          </select>

          <label>Precio</label>
          <input id="price" type="number" class="form-control mb-2" placeholder="89000" value="0">

          <label>Consultas nutrición</label>
          <input id="nutri" type="number" class="form-control mb-2" value="0">

          <label>Consultas fitness</label>
          <input id="fit" type="number" class="form-control mb-2" value="0">

          <label class="mt-2">
            <input id="library" type="checkbox" /> Acceso a biblioteca
          </label>

          <div class="mt-2">
            <label>
              <input id="active" type="checkbox" checked /> Plan activo
            </label>
          </div>
        </div>
      `,
      showCancelButton: true,
      confirmButtonText: 'Crear',
      preConfirm: () => {
        const name = (document.getElementById('name') as HTMLInputElement).value.trim();
        const type = (document.getElementById('type') as HTMLSelectElement).value as PlanType;
        const price = Number((document.getElementById('price') as HTMLInputElement).value);
        const nutritionConsultations = Number((document.getElementById('nutri') as HTMLInputElement).value);
        const fitnessConsultations = Number((document.getElementById('fit') as HTMLInputElement).value);
        const hasLibraryAccess = (document.getElementById('library') as HTMLInputElement).checked;
        const isActive = (document.getElementById('active') as HTMLInputElement).checked;

        if (!name) {
          Swal.showValidationMessage('El nombre es obligatorio');
          return;
        }
        if (!type) {
          Swal.showValidationMessage('Selecciona un tipo');
          return;
        }
        if (Number.isNaN(price) || price < 0) {
          Swal.showValidationMessage('Precio inválido');
          return;
        }

        const payload: CreatePlanPayload = {
          name,
          type,
          price,
          nutritionConsultations: Number.isNaN(nutritionConsultations) ? 0 : nutritionConsultations,
          fitnessConsultations: Number.isNaN(fitnessConsultations) ? 0 : fitnessConsultations,
          hasLibraryAccess,
          isActive,
        };

        return payload;
      },
    });

    if (!form) return;

    this.plansService.create(form).subscribe({
      next: () => {
        Swal.fire('OK', 'Plan creado', 'success');
        this.fetch();
      },
      error: (err) => {
        const msg = err?.error?.message || 'No se pudo crear el plan';
        Swal.fire('Error', msg, 'error');
      },
    });
  }

  async editPlan(plan: PlanRow): Promise<void> {
    const { value: form } = await Swal.fire({
      title: 'Editar Plan',
      width: 800,
      html: `
        <div class="text-left">
          <label>Nombre</label>
          <input id="name" class="form-control mb-2" value="${plan.name}">

          <label>Precio</label>
          <input id="price" type="number" class="form-control mb-2" value="${plan.price}">

          <label>Consultas nutrición</label>
          <input id="nutri" type="number" class="form-control mb-2" value="${plan.nutritionConsultations}">

          <label>Consultas fitness</label>
          <input id="fit" type="number" class="form-control mb-2" value="${plan.fitnessConsultations}">

          <label class="mt-2">
            <input id="library" type="checkbox" ${plan.hasLibraryAccess ? 'checked' : ''} /> Acceso a biblioteca
          </label>

          <div class="mt-2">
            <label>
              <input id="active" type="checkbox" ${plan.isActive ? 'checked' : ''} /> Plan activo
            </label>
          </div>

          <small class="text-muted d-block mt-2">Tipo no se edita (es unique). Si necesitas cambiarlo, crea otro plan.</small>
        </div>
      `,
      showCancelButton: true,
      confirmButtonText: 'Guardar',
      preConfirm: () => {
        const name = (document.getElementById('name') as HTMLInputElement).value.trim();
        const price = Number((document.getElementById('price') as HTMLInputElement).value);
        const nutritionConsultations = Number((document.getElementById('nutri') as HTMLInputElement).value);
        const fitnessConsultations = Number((document.getElementById('fit') as HTMLInputElement).value);
        const hasLibraryAccess = (document.getElementById('library') as HTMLInputElement).checked;
        const isActive = (document.getElementById('active') as HTMLInputElement).checked;

        if (!name) {
          Swal.showValidationMessage('El nombre es obligatorio');
          return;
        }
        if (Number.isNaN(price) || price < 0) {
          Swal.showValidationMessage('Precio inválido');
          return;
        }

        const payload: UpdatePlanPayload = {
          name,
          price,
          nutritionConsultations: Number.isNaN(nutritionConsultations) ? 0 : nutritionConsultations,
          fitnessConsultations: Number.isNaN(fitnessConsultations) ? 0 : fitnessConsultations,
          hasLibraryAccess,
          isActive,
        };

        return payload;
      },
    });

    if (!form) return;

    this.plansService.update(plan.uuid, form).subscribe({
      next: () => {
        Swal.fire('Actualizado', 'Plan actualizado', 'success');
        this.fetch();
      },
      error: (err) => {
        const msg = err?.error?.message || 'No se pudo actualizar el plan';
        Swal.fire('Error', msg, 'error');
      },
    });
  }

  async deactivate(plan: PlanRow): Promise<void> {
    const ok = await Swal.fire({
      title: '¿Desactivar plan?',
      text: 'Esto hará isActive=false en la BD.',
      icon: 'warning',
      showCancelButton: true,
      confirmButtonText: 'Sí',
      cancelButtonText: 'Cancelar',
    });

    if (!ok.isConfirmed) return;

    this.plansService.deactivate(plan.uuid).subscribe({
      next: () => {
        Swal.fire('Desactivado', 'Plan desactivado', 'success');
        this.fetch();
      },
      error: (err) => {
        const msg = err?.error?.message || 'No se pudo desactivar el plan';
        Swal.fire('Error', msg, 'error');
      },
    });
  }
}