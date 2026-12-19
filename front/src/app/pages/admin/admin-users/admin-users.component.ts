import { Component, OnInit } from '@angular/core';
import Swal from 'sweetalert2';

import { AdminUsersService } from 'src/app/services/admin-users.service';
import { AdminCredentialsService } from 'src/app/services/admin-credentials.service';

type Role = 'USER' | 'PROFESSIONAL' | 'ADMIN';
type ActiveFilter = 'ALL' | 'ACTIVE' | 'INACTIVE';

interface AdminUserRow {
  uuid: string; // user uuid
  fullName: string;
  email: string;
  credential: {
    uuid: string; // credential uuid (clave para activar/desactivar/cambiar rol)
    role: Role;
    isActive: boolean;
  };
}

@Component({
  selector: 'app-admin-users',
  templateUrl: './admin-users.component.html',
  styleUrls: ['./admin-users.component.scss'],
})
export class AdminUsersComponent implements OnInit {
  loading = true;

  users: AdminUserRow[] = [];
  filtered: AdminUserRow[] = [];

  searchTerm = '';
  roleFilter: Role | 'ALL' = 'ALL';
  activeFilter: ActiveFilter = 'ALL';

  constructor(
    private adminUsersService: AdminUsersService,
    private adminCredentialsService: AdminCredentialsService,
  ) {}

  ngOnInit(): void {
    this.fetchUsers();
  }

  /** ✅ Construimos la tabla desde /credentials/all (porque trae credencial + user) */
  fetchUsers(): void {
    this.loading = true;

    this.adminCredentialsService.getAll().subscribe({
      next: (res: any) => {
        const data = res?.data ?? res ?? [];
        const rows = Array.isArray(data) ? data : [];

        this.users = rows
          .filter((c: any) => !!c?.user?.uuid) // debe tener user asociado
          .map((c: any): AdminUserRow => ({
            uuid: c.user.uuid,
            fullName: c.user.fullName ?? 'Sin nombre',
            email: c.email ?? c.user.email ?? '',
            credential: {
              uuid: c.uuid,
              role: ((c.role ?? 'USER') as string).toUpperCase() as Role,
              isActive: (c.isActive ?? true) === true,
            },
          }));

        this.applyFilters();
        this.loading = false;
      },
      error: (err) => {
        console.error(err);
        this.loading = false;
        Swal.fire('Error', 'No se pudo cargar usuarios', 'error');
      },
    });
  }

  applyFilters(): void {
    const term = (this.searchTerm || '').toLowerCase().trim();

    this.filtered = this.users.filter((u) => {
      const role = (u?.credential?.role || 'USER').toUpperCase();
      const isActive = !!(u?.credential?.isActive ?? true);

      const byRole = this.roleFilter === 'ALL' ? true : role === this.roleFilter;
      const byActive =
        this.activeFilter === 'ALL'
          ? true
          : this.activeFilter === 'ACTIVE'
            ? isActive
            : !isActive;

      const byTerm = !term
        ? true
        : (u?.uuid || '').toLowerCase().includes(term) ||
          (u?.fullName || '').toLowerCase().includes(term) ||
          (u?.email || '').toLowerCase().includes(term);

      return byRole && byActive && byTerm;
    });
  }

  onReload(): void {
    this.fetchUsers();
  }

  viewDetail(u: AdminUserRow): void {
    const uuid = u?.uuid;
    if (!uuid) return;

    this.adminUsersService.findByUuid(uuid).subscribe({
      next: (res: any) => {
        const user = res?.data ?? res;

        const role = ((user?.credential?.role ?? u.credential.role) as string).toUpperCase();
        const isActive = (user?.credential?.isActive ?? u.credential.isActive) ? 'Sí' : 'No';

        Swal.fire({
          title: 'Detalle de Usuario',
          html: `
            <div style="text-align:left">
              <p><b>UUID:</b> ${user?.uuid || ''}</p>
              <p><b>Nombre:</b> ${user?.fullName || ''}</p>
              <p><b>Email:</b> ${user?.email || ''}</p>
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

  async toggleActive(u: AdminUserRow): Promise<void> {
    const credUuid = u?.credential?.uuid;
    if (!credUuid) {
      Swal.fire('Atención', 'No se encontró UUID de credencial', 'warning');
      return;
    }

    const isActive = !!u.credential.isActive;
    const action = isActive ? 'desactivar' : 'activar';

    const ok = await Swal.fire({
      title: `¿${action} cuenta?`,
      text: 'Esto afectará credenciales y usuario en la BD.',
      icon: 'warning',
      showCancelButton: true,
      confirmButtonText: 'Sí',
      cancelButtonText: 'Cancelar',
    });

    if (!ok.isConfirmed) return;

    const req$ = isActive
      ? this.adminCredentialsService.desactivate(credUuid)
      : this.adminCredentialsService.activate(credUuid);

    req$.subscribe({
      next: () => {
        Swal.fire('Listo', `Cuenta ${action}da`, 'success');
        this.fetchUsers(); // recarga para reflejar BD
      },
      error: (err) => {
        const msg = err?.error?.message || 'No se pudo actualizar';
        Swal.fire('Error', msg, 'error');
      },
    });
  }

  async changeRole(u: AdminUserRow): Promise<void> {
    const credUuid = u?.credential?.uuid;
    if (!credUuid) {
      Swal.fire('Atención', 'No se encontró UUID de credencial', 'warning');
      return;
    }

    const currentRole = (u?.credential?.role || 'USER').toUpperCase();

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

    this.adminCredentialsService.changeRole(credUuid, value).subscribe({
      next: () => {
        Swal.fire('Listo', 'Rol actualizado', 'success');
        this.fetchUsers();
      },
      error: (err) => {
        const msg = err?.error?.message || 'No se pudo cambiar el rol';
        Swal.fire('Error', msg, 'error');
      },
    });
  }
}