import { Component, OnInit } from '@angular/core';
import Swal from 'sweetalert2';
import {
  UserProfessionalsService,
  UserProfessionalRow,
  ProfessionalType,
} from 'src/app/services/user-professionals.service';

@Component({
  selector: 'app-user-professionals',
  templateUrl: './user-professionals.component.html',
  styleUrls: ['./user-professionals.component.scss'],
})
export class UserProfessionalsComponent implements OnInit {
  loading = true;

  professionals: UserProfessionalRow[] = [];
  filtered: UserProfessionalRow[] = [];

  searchTerm = '';
  typeFilter: 'ALL' | ProfessionalType = 'ALL';

  types: ProfessionalType[] = ['NUTRITIONIST', 'SPORTS_DOCTOR'];

  constructor(private readonly service: UserProfessionalsService) {}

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
          isApproved: p.isApproved,
          isActive: p.isActive,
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
        : (p.professionalTitle || '').toLowerCase().includes(term) ||
          (p.user?.fullName || '').toLowerCase().includes(term) ||
          (p.user?.email || '').toLowerCase().includes(term) ||
          (p.type || '').toLowerCase().includes(term);

      const byType =
        this.typeFilter === 'ALL' ? true : p.type === this.typeFilter;

      return byTerm && byType;
    });
  }

  onReload(): void {
    this.fetch();
  }

  private getTypeLabel(type: ProfessionalType): string {
    if (type === 'NUTRITIONIST') return 'Nutricionista';
    if (type === 'SPORTS_DOCTOR') return 'Entrenador / Doc. Deportivo';
    return type;
  }

  viewDetail(p: UserProfessionalRow): void {
    this.loading = true;

    this.service.getByUuid(p.uuid).subscribe({
      next: (res: any) => {
        this.loading = false;
        const data = res?.data ?? res ?? p;

        Swal.fire({
          title: 'Perfil profesional',
          html: `
            <div style="text-align:left">
              <div><strong>Nombre:</strong> ${data?.user?.fullName || 'Profesional'}</div>
              <div><strong>Especialidad:</strong> ${this.getTypeLabel(data?.type || p.type)}</div>
              <div><strong>Título:</strong> ${data?.professionalTitle || p.professionalTitle}</div>
              <div><strong>Licencia:</strong> ${data?.licenseNumber ?? p.licenseNumber ?? '-'}</div>
              <div><strong>Experiencia:</strong> ${data?.yearsOfExperience ?? p.yearsOfExperience ?? 0} años</div>
              ${data?.photoUrl ? `<hr/><img src="${data.photoUrl}" style="width:100%;max-height:260px;object-fit:cover;border-radius:10px;" />` : ''}
              ${data?.bio ? `<hr/><div><strong>Bio:</strong><br/>${data.bio}</div>` : ''}
              <hr/>
              <small class="text-muted">
                Para agendar, entra a <b>Consultas</b> y selecciona este profesional.
              </small>
            </div>
          `,
          confirmButtonText: 'Cerrar',
        });
      },
      error: (err) => {
        console.error(err);
        this.loading = false;
        Swal.fire('Error', 'No se pudo cargar el perfil', 'error');
      },
    });
  }

  /**
   * ✅ (Opcional) Botón "Agendar"
   * Si ya tienes ruta de consultas, aquí navegas.
   * Si NO tienes router aún, lo dejamos sin implementar.
   */
  agendar(p: UserProfessionalRow): void {
    Swal.fire({
      title: 'Agendar',
      text: `Aquí puedes redirigir a tu módulo de Consultas con el profesional: ${p.professionalTitle}`,
      icon: 'info',
      confirmButtonText: 'OK',
    });
  }
}