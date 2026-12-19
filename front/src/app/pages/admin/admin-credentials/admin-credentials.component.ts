import { Component, OnInit } from '@angular/core';
import Swal from 'sweetalert2';
import { AdminCredentialsService } from 'src/app/services/admin-credentials.service';

type Role = 'USER' | 'PROFESSIONAL' | 'ADMIN';
type ActiveFilter = 'ALL' | 'ACTIVE' | 'INACTIVE';

interface AdminCredentialRow {
  uuid: string;
  email: string;
  role: Role;
  isActive: boolean;
  createdAt?: string;
  updatedAt?: string;
}

@Component({
  selector: 'app-admin-credentials',
  templateUrl: './admin-credentials.component.html',
  styleUrls: ['./admin-credentials.component.scss'],
})
export class AdminCredentialsComponent implements OnInit {
  loading = true;

  credentials: AdminCredentialRow[] = [];
  filtered: AdminCredentialRow[] = [];

  searchTerm = '';
  roleFilter: Role | 'ALL' = 'ALL';
  activeFilter: ActiveFilter = 'ALL';

  constructor(private adminCredentialsService: AdminCredentialsService) {}

  ngOnInit(): void {
    this.fetchCredentials();
  }

  fetchCredentials(): void {
    this.loading = true;

    this.adminCredentialsService.getAll().subscribe({
      next: (res: any) => {
        const data = res?.data ?? res ?? [];
        const rows = Array.isArray(data) ? data : [];

        this.credentials = rows.map((c: any): AdminCredentialRow => ({
          uuid: c.uuid,
          email: c.email,
          role: ((c.role ?? 'USER') as string).toUpperCase() as Role,
          isActive: (c.isActive ?? true) === true,
          createdAt: c.createdAt,
          updatedAt: c.updatedAt,
        }));

        this.applyFilters();
        this.loading = false;
      },
      error: (err) => {
        console.error(err);
        this.loading = false;
        Swal.fire('Error', 'No se pudo cargar credenciales', 'error');
      },
    });
  }

  applyFilters(): void {
    const term = (this.searchTerm || '').toLowerCase().trim();

    this.filtered = this.credentials.filter((c) => {
      const byRole = this.roleFilter === 'ALL' ? true : c.role === this.roleFilter;
      const byActive =
        this.activeFilter === 'ALL'
          ? true
          : this.activeFilter === 'ACTIVE'
            ? c.isActive === true
            : c.isActive === false;

      const byTerm = !term
        ? true
        : (c.uuid || '').toLowerCase().includes(term) ||
          (c.email || '').toLowerCase().includes(term);

      return byRole && byActive && byTerm;
    });
  }

  onReload(): void {
    this.fetchCredentials();
  }

  viewDetail(c: AdminCredentialRow): void {
    const uuid = c?.uuid;
    if (!uuid) return;

    this.adminCredentialsService.getByUuid(uuid).subscribe({
      next: (res: any) => {
        const cred = res?.data ?? res;
        const role = ((cred?.role ?? '') as string).toUpperCase();
        const isActive = (cred?.isActive ?? false) ? 'Sí' : 'No';

        Swal.fire({
          title: 'Detalle de Credencial',
          html: `
            <div style="text-align:left">
              <p><b>UUID:</b> ${cred?.uuid || ''}</p>
              <p><b>Email:</b> ${cred?.email || ''}</p>
              <p><b>Rol:</b> ${role}</p>
              <p><b>Activo:</b> ${isActive}</p>
            </div>
          `,
          confirmButtonText: 'Cerrar',
        });
      },
      error: () => Swal.fire('Error', 'No se pudo cargar el detalle', 'error'),
    });
  }

  async toggleActive(c: AdminCredentialRow): Promise<void> {
    const uuid = c?.uuid;
    if (!uuid) return;

    const action = c.isActive ? 'desactivar' : 'activar';

    const ok = await Swal.fire({
      title: `¿${action} credencial?`,
      text: 'Confirma para continuar',
      icon: 'warning',
      showCancelButton: true,
      confirmButtonText: 'Sí',
      cancelButtonText: 'Cancelar',
    });

    if (!ok.isConfirmed) return;

    const req$ = c.isActive
      ? this.adminCredentialsService.desactivate(uuid)
      : this.adminCredentialsService.activate(uuid);

    req$.subscribe({
      next: () => {
        Swal.fire('Listo', `Credencial ${action}da`, 'success');
        this.fetchCredentials();
      },
      error: (err) => {
        const msg = err?.error?.message || 'No se pudo actualizar';
        Swal.fire('Error', msg, 'error');
      },
    });
  }

  async changeRole(c: AdminCredentialRow): Promise<void> {
    const uuid = c?.uuid;
    if (!uuid) return;

    const currentRole = (c?.role || 'USER').toUpperCase();

    const { value } = await Swal.fire({
      title: 'Cambiar rol',
      input: 'select',
      inputOptions: {
        USER: 'USER',
        PROFESSIONAL: 'PROFESSIONAL',
        ADMIN: 'ADMIN',
      },
      inputValue: currentRole,
      showCancelButton: true,
      confirmButtonText: 'Guardar',
    });

    if (!value) return;

    this.adminCredentialsService.changeRole(uuid, value).subscribe({
      next: () => {
        Swal.fire('Listo', 'Rol actualizado', 'success');
        this.fetchCredentials();
      },
      error: (err) => {
        const msg = err?.error?.message || 'No se pudo cambiar el rol';
        Swal.fire('Error', msg, 'error');
      },
    });
  }
}