import { Component, OnInit } from '@angular/core';
import Swal from 'sweetalert2';
import { AdminConsultationsService } from 'src/app/services/admin-consultations.service';

@Component({
  selector: 'app-admin-consultations',
  templateUrl: './admin-consultations.component.html',
  styleUrls: ['./admin-consultations.component.scss'],
})
export class AdminConsultationsComponent implements OnInit {
  loading = true;

  rows: any[] = [];
  filtered: any[] = [];

  searchTerm = '';
  statusFilter: string | 'ALL' = 'ALL';

  statuses = ['SCHEDULED', 'COMPLETED', 'CANCELED', 'NO_SHOW'];

  constructor(private api: AdminConsultationsService) {}

  ngOnInit(): void {
    this.fetch();
  }

  fetch() {
    this.loading = true;
    this.api.getAll().subscribe({
      next: (res: any) => {
        const data = res?.data || res || [];
        const arr = Array.isArray(data) ? data : [];
        this.rows = arr;
        this.applyFilters();
        this.loading = false;
      },
      error: (e) => {
        console.error(e);
        this.loading = false;
        Swal.fire('Error', e?.error?.message || 'No se pudieron cargar consultas', 'error');
      },
    });
  }

  applyFilters() {
    const term = (this.searchTerm || '').toLowerCase().trim();

    this.filtered = this.rows.filter((c) => {
      const byTerm = !term
        ? true
        : (c.uuid || '').toLowerCase().includes(term) ||
          (c.user?.uuid || '').toLowerCase().includes(term) ||
          (c.user?.email || '').toLowerCase().includes(term) ||
          (c.professional?.uuid || '').toLowerCase().includes(term) ||
          (c.professional?.email || '').toLowerCase().includes(term);

      const byStatus = this.statusFilter === 'ALL' ? true : c.status === this.statusFilter;

      return byTerm && byStatus;
    });
  }

  onReload() {
    this.fetch();
  }

  async viewDetail(c: any) {
    Swal.fire({
      title: 'Detalle de consulta',
      html: `
        <div style="text-align:left">
          <div><b>UUID:</b> ${c.uuid}</div>
          <div><b>Tipo:</b> ${c.type}</div>
          <div><b>Estado:</b> ${c.status}</div>
          <div><b>Fecha:</b> ${c.scheduledAt ? new Date(c.scheduledAt).toLocaleString() : '-'}</div>
          <hr/>
          <div><b>User:</b> ${c.user?.email || c.user?.uuid || '-'}</div>
          <div><b>Profesional:</b> ${c.professional?.email || c.professional?.uuid || '-'}</div>
          <hr/>
          <div><b>Meeting:</b> ${c.meetingUrl ? `<a href="${c.meetingUrl}" target="_blank">${c.meetingUrl}</a>` : '-'}</div>
          <div><b>Notas:</b> ${c.professionalNotes || '-'}</div>
        </div>
      `,
      confirmButtonText: 'Cerrar',
    });
  }

  async changeStatus(c: any) {
    const { value: status } = await Swal.fire({
      title: 'Cambiar estado',
      input: 'select',
      inputOptions: this.statuses.reduce((acc: any, s) => {
        acc[s] = s;
        return acc;
      }, {}),
      inputValue: c.status,
      showCancelButton: true,
      confirmButtonText: 'Guardar',
    });

    if (!status) return;

    this.api.update(c.uuid, { status }).subscribe({
      next: () => {
        Swal.fire('OK', 'Estado actualizado', 'success');
        this.fetch();
      },
      error: (e) => {
        Swal.fire('Error', e?.error?.message || 'No se pudo actualizar', 'error');
      },
    });
  }

  async editNotes(c: any) {
    const { value: notes } = await Swal.fire({
      title: 'Notas del profesional',
      input: 'textarea',
      inputValue: c.professionalNotes || '',
      inputPlaceholder: 'Escribe notas...',
      showCancelButton: true,
      confirmButtonText: 'Guardar',
    });

    if (notes === undefined) return;

    this.api.update(c.uuid, { professionalNotes: notes }).subscribe({
      next: () => {
        Swal.fire('OK', 'Notas actualizadas', 'success');
        this.fetch();
      },
      error: (e) => {
        Swal.fire('Error', e?.error?.message || 'No se pudo actualizar', 'error');
      },
    });
  }

  async cancel(c: any) {
    const ok = await Swal.fire({
      title: 'Cancelar consulta',
      text: '¿Seguro?',
      icon: 'warning',
      showCancelButton: true,
      confirmButtonText: 'Sí, cancelar',
      cancelButtonText: 'No',
    });

    if (!ok.isConfirmed) return;

    this.api.cancel(c.uuid).subscribe({
      next: () => {
        Swal.fire('OK', 'Consulta cancelada', 'success');
        this.fetch();
      },
      error: (e) => {
        Swal.fire('Error', e?.error?.message || 'No se pudo cancelar', 'error');
      },
    });
  }
}