import { Component, OnInit } from '@angular/core';
import Swal from 'sweetalert2';
import {
  AdminProfessionalsService,
  AdminProfessionalRow,
  AdminCreateProfessionalDto,
  ProfessionalType,
} from 'src/app/services/admin-professional.service';

@Component({
  selector: 'app-admin-professionals',
  templateUrl: './admin-professionals.component.html',
  styleUrls: ['./admin-professionals.component.scss'],
})
export class AdminProfessionalsComponent implements OnInit {
  loading = true;

  professionals: AdminProfessionalRow[] = [];
  filtered: AdminProfessionalRow[] = [];

  searchTerm = '';
  statusFilter: 'ALL' | 'ACTIVE' | 'INACTIVE' = 'ALL';
  approvalFilter: 'ALL' | 'APPROVED' | 'PENDING' = 'ALL';

  types: ProfessionalType[] = ['NUTRITIONIST', 'SPORTS_DOCTOR'];

  constructor(private readonly service: AdminProfessionalsService) {}

  ngOnInit(): void {
    this.fetch();
  }

  fetch(): void {
    this.loading = true;

    this.service.getAll().subscribe({
      next: (res: any) => {
        const data = res?.data ?? res ?? [];
        const rows = Array.isArray(data) ? data : [];

        this.professionals = rows.map((p: any) => ({
          uuid: p.uuid,
          type: p.type,
          professionalTitle: p.professionalTitle,
          licenseNumber: p.licenseNumber ?? null,
          yearsOfExperience: Number(p.yearsOfExperience ?? 0),
          bio: p.bio ?? null,
          photoUrl: p.photoUrl ?? null,
          isApproved: !!p.isApproved,
          isActive: !!p.isActive,
          createdAt: p.createdAt || p.created_at,
          updatedAt: p.updatedAt || p.updated_at,
          user: p.user
            ? {
                uuid: p.user.uuid,
                email: p.user.email,
                fullName: p.user.fullName || p.user.name,
              }
            : undefined,
        }));

        this.applyFilters();
        this.loading = false;
      },
      error: (err) => {
        console.error(err);
        this.loading = false;
        Swal.fire('Error', 'No se pudieron cargar profesionales', 'error');
      },
    });
  }

  applyFilters(): void {
    const term = (this.searchTerm || '').toLowerCase().trim();

    this.filtered = this.professionals.filter((p) => {
      const byTerm = !term
        ? true
        : (p.uuid || '').toLowerCase().includes(term) ||
          (p.user?.uuid || '').toLowerCase().includes(term) ||
          (p.user?.email || '').toLowerCase().includes(term) ||
          (p.user?.fullName || '').toLowerCase().includes(term) ||
          (p.professionalTitle || '').toLowerCase().includes(term);

      const byActive =
        this.statusFilter === 'ALL'
          ? true
          : this.statusFilter === 'ACTIVE'
            ? p.isActive === true
            : p.isActive === false;

      const byApproval =
        this.approvalFilter === 'ALL'
          ? true
          : this.approvalFilter === 'APPROVED'
            ? p.isApproved === true
            : p.isApproved === false;

      return byTerm && byActive && byApproval;
    });
  }

  onReload(): void {
    this.fetch();
  }

  async viewDetail(p: AdminProfessionalRow): Promise<void> {
    this.loading = true;

    this.service.getByUuid(p.uuid).subscribe({
      next: (res: any) => {
        this.loading = false;
        const data = res?.data ?? res;

        Swal.fire({
          title: 'Detalle profesional',
          html: `
            <div style="text-align:left">
              <div><strong>UUID:</strong> ${data?.uuid || p.uuid}</div>
              <div><strong>Tipo:</strong> ${data?.type || p.type}</div>
              <div><strong>Título:</strong> ${data?.professionalTitle || p.professionalTitle}</div>
              <div><strong>Licencia:</strong> ${data?.licenseNumber ?? p.licenseNumber ?? '-'}</div>
              <div><strong>Experiencia:</strong> ${data?.yearsOfExperience ?? p.yearsOfExperience ?? 0} años</div>
              <div><strong>Aprobado:</strong> ${(data?.isApproved ?? p.isApproved) ? 'SI' : 'NO'}</div>
              <div><strong>Activo:</strong> ${(data?.isActive ?? p.isActive) ? 'SI' : 'NO'}</div>
              <hr/>
              <div><strong>Usuario:</strong> ${data?.user?.email || p.user?.email || '-'}</div>
              <div><small class="text-muted">${data?.user?.uuid || p.user?.uuid || ''}</small></div>
              ${data?.photoUrl ? `<hr/><img src="${data.photoUrl}" style="width:100%;max-height:240px;object-fit:cover;border-radius:10px;" />` : ''}
              ${data?.bio ? `<hr/><div><strong>Bio:</strong><br/>${data.bio}</div>` : ''}
            </div>
          `,
          confirmButtonText: 'Cerrar',
        });
      },
      error: (err) => {
        console.error(err);
        this.loading = false;
        Swal.fire('Error', 'No se pudo cargar el detalle', 'error');
      },
    });
  }

  async createProfessional(): Promise<void> {
    const { value: formValues } = await Swal.fire({
      title: 'Crear perfil profesional',
      html: `
        <input id="userUuid" class="swal2-input" placeholder="userUuid (UUID del usuario)" />
        <select id="type" class="swal2-select" style="width:80%;padding:10px;border-radius:6px;">
          ${this.types.map((t) => `<option value="${t}">${t}</option>`).join('')}
        </select>
        <input id="title" class="swal2-input" placeholder="Título profesional" />
        <input id="license" class="swal2-input" placeholder="Licencia (opcional)" />
        <input id="years" class="swal2-input" placeholder="Años experiencia (opcional)" type="number" />
        <input id="photoUrl" class="swal2-input" placeholder="photoUrl (opcional)" />
        <textarea id="bio" class="swal2-textarea" placeholder="Bio (opcional)"></textarea>
      `,
      focusConfirm: false,
      showCancelButton: true,
      confirmButtonText: 'Crear',
      preConfirm: () => {
        const userUuid = (document.getElementById('userUuid') as HTMLInputElement).value?.trim();
        const type = (document.getElementById('type') as HTMLSelectElement).value as ProfessionalType;
        const professionalTitle = (document.getElementById('title') as HTMLInputElement).value?.trim();
        const licenseNumber = (document.getElementById('license') as HTMLInputElement).value?.trim();
        const years = (document.getElementById('years') as HTMLInputElement).value?.trim();
        const photoUrl = (document.getElementById('photoUrl') as HTMLInputElement).value?.trim();
        const bio = (document.getElementById('bio') as HTMLTextAreaElement).value?.trim();

        if (!userUuid) {
          Swal.showValidationMessage('userUuid es obligatorio');
          return;
        }
        if (!professionalTitle) {
          Swal.showValidationMessage('Título profesional es obligatorio');
          return;
        }

        const dto: AdminCreateProfessionalDto = {
          userUuid,
          type,
          professionalTitle,
          licenseNumber: licenseNumber || undefined,
          yearsOfExperience: years ? Number(years) : undefined,
          photoUrl: photoUrl || undefined,
          bio: bio || undefined,
        };

        return dto;
      },
    });

    if (!formValues) return;

    this.service.create(formValues).subscribe({
      next: () => {
        Swal.fire('OK', 'Perfil profesional creado', 'success');
        this.fetch();
      },
      error: (err) => {
        console.error(err);
        const msg = err?.error?.message || 'No se pudo crear el perfil';
        Swal.fire('Error', msg, 'error');
      },
    });
  }

  async toggleApproval(p: AdminProfessionalRow): Promise<void> {
    const nextValue = !p.isApproved;

    const confirm = await Swal.fire({
      title: nextValue ? 'Aprobar profesional' : 'Quitar aprobación',
      text: `¿Deseas cambiar aprobación a: ${nextValue ? 'APROBADO' : 'PENDIENTE'}?`,
      icon: 'warning',
      showCancelButton: true,
      confirmButtonText: 'Sí',
    });

    if (!confirm.isConfirmed) return;

    this.service.approve(p.uuid, nextValue).subscribe({
      next: () => {
        Swal.fire('OK', 'Aprobación actualizada', 'success');
        this.fetch();
      },
      error: (err) => {
        console.error(err);
        const msg = err?.error?.message || 'No se pudo actualizar aprobación';
        Swal.fire('Error', msg, 'error');
      },
    });
  }

  async deactivate(p: AdminProfessionalRow): Promise<void> {
    const confirm = await Swal.fire({
      title: 'Desactivar profesional',
      text: 'Esto marcará isActive=false',
      icon: 'warning',
      showCancelButton: true,
      confirmButtonText: 'Desactivar',
    });

    if (!confirm.isConfirmed) return;

    this.service.deactivate(p.uuid).subscribe({
      next: () => {
        Swal.fire('OK', 'Profesional desactivado', 'success');
        this.fetch();
      },
      error: (err) => {
        console.error(err);
        const msg = err?.error?.message || 'No se pudo desactivar';
        Swal.fire('Error', msg, 'error');
      },
    });
  }

  async remove(p: AdminProfessionalRow): Promise<void> {
    const confirm = await Swal.fire({
      title: 'Eliminar perfil profesional',
      text: 'Esto eliminará el perfil (no el usuario) y no se puede deshacer.',
      icon: 'warning',
      showCancelButton: true,
      confirmButtonText: 'Eliminar',
    });

    if (!confirm.isConfirmed) return;

    this.service.remove(p.uuid).subscribe({
      next: () => {
        Swal.fire('OK', 'Perfil eliminado', 'success');
        this.fetch();
      },
      error: (err) => {
        console.error(err);
        const msg = err?.error?.message || 'No se pudo eliminar';
        Swal.fire('Error', msg, 'error');
      },
    });
  }
}