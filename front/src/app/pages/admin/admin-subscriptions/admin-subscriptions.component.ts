import { Component, OnInit } from '@angular/core';
import Swal from 'sweetalert2';
import {
  AdminSubscriptionsService,
  SubscriptionStatus,
} from 'src/app/services/admin-subscriptions.service';

type StatusFilter = 'ALL' | SubscriptionStatus;

interface AdminSubscriptionRow {
  uuid: string;
  status: SubscriptionStatus;
  billingCycle: string;
  startDate: string | null;
  endDate: string | null;

  userEmail: string;
  userUuid: string;

  planName: string;
  planType: string;
  planPrice?: number | null;
}

@Component({
  selector: 'app-admin-subscriptions',
  templateUrl: './admin-subscription.component.html',
  styleUrls: ['./admin-subscriptions.component.scss'],
})
export class AdminSubscriptionsComponent implements OnInit {
  loading = true;

  subs: AdminSubscriptionRow[] = [];
  filtered: AdminSubscriptionRow[] = [];

  searchTerm = '';
  statusFilter: StatusFilter = 'ALL';

  /**
   * ✅ Enum REAL según tu backend:
   * export enum SubscriptionStatus {
   *   ACTIVE = 'ACTIVE',
   *   PAUSED = 'PAUSED',
   *   CANCELED = 'CANCELED',
   *   EXPIRED = 'EXPIRED',
   * }
   */
  subscriptionStatuses: SubscriptionStatus[] = [
    'ACTIVE',
    'PAUSED',
    'CANCELED',
    'EXPIRED',
  ];

  constructor(private subsService: AdminSubscriptionsService) {}

  ngOnInit(): void {
    this.fetch();
  }

  private toDateOnly(value: any): string | null {
    if (!value) return null;
    try {
      return String(value).slice(0, 10);
    } catch {
      return null;
    }
  }

  fetch(): void {
    this.loading = true;

    this.subsService.getAll().subscribe({
      next: (res: any) => {
        const data = res?.data ?? res ?? [];
        const rows = Array.isArray(data) ? data : [];

        this.subs = rows.map((s: any): AdminSubscriptionRow => ({
          uuid: s.uuid,
          status: (s.status || 'ACTIVE') as SubscriptionStatus,
          billingCycle: s.billingCycle || '-',
          startDate: this.toDateOnly(s.startDate),
          endDate: this.toDateOnly(s.endDate),

          userEmail: s.user?.email ?? '',
          userUuid: s.user?.uuid ?? '',

          planName: s.plan?.name ?? '-',
          planType: s.plan?.type ?? '-',
          planPrice: s.plan?.price ?? null,
        }));

        this.applyFilters();
        this.loading = false;
      },
      error: (err) => {
        console.error(err);
        this.loading = false;
        Swal.fire('Error', 'No se pudieron cargar las suscripciones', 'error');
      },
    });
  }

  applyFilters(): void {
    const term = (this.searchTerm || '').toLowerCase().trim();

    this.filtered = this.subs.filter((s) => {
      const byStatus =
        this.statusFilter === 'ALL' ? true : s.status === this.statusFilter;

      const byTerm = !term
        ? true
        : (s.uuid || '').toLowerCase().includes(term) ||
          (s.userEmail || '').toLowerCase().includes(term) ||
          (s.userUuid || '').toLowerCase().includes(term) ||
          (s.planName || '').toLowerCase().includes(term) ||
          (s.planType || '').toLowerCase().includes(term);

      return byStatus && byTerm;
    });
  }

  onReload(): void {
    this.fetch();
  }

  async viewDetail(s: AdminSubscriptionRow): Promise<void> {
    try {
      this.loading = true;
      const res = await this.subsService.getByUuid(s.uuid).toPromise();
      const sub = res?.data ?? res;
      this.loading = false;

      const start = this.toDateOnly(sub?.startDate) ?? s.startDate ?? '-';
      const end = this.toDateOnly(sub?.endDate) ?? s.endDate ?? '-';

      Swal.fire({
        title: 'Detalle de Suscripción',
        width: 800,
        html: `
          <div style="text-align:left">
            <div><strong>UUID:</strong> ${sub?.uuid || s.uuid}</div>
            <div><strong>Status:</strong> ${sub?.status || s.status}</div>
            <div><strong>Ciclo:</strong> ${sub?.billingCycle || s.billingCycle}</div>
            <div><strong>Inicio:</strong> ${start}</div>
            <div><strong>Fin:</strong> ${end}</div>
            <hr/>
            <div><strong>Usuario:</strong> ${(sub?.user?.email || s.userEmail || s.userUuid || '-')}</div>
            <div><strong>Plan:</strong> ${(sub?.plan?.name || s.planName || '-')} (${sub?.plan?.type || s.planType || '-'})</div>
          </div>
        `,
        confirmButtonText: 'Cerrar',
      });
    } catch (err) {
      console.error(err);
      this.loading = false;
      Swal.fire('Error', 'No se pudo cargar el detalle', 'error');
    }
  }

  async changeStatus(s: AdminSubscriptionRow): Promise<void> {
    const inputOptions = this.subscriptionStatuses.reduce((acc: any, st) => {
      acc[st] = st;
      return acc;
    }, {});

    const { value } = await Swal.fire({
      title: 'Actualizar estado',
      input: 'select',
      inputOptions,
      inputValue: s.status,
      showCancelButton: true,
      confirmButtonText: 'Guardar',
      preConfirm: () => {
        const val = (Swal.getInput() as unknown as HTMLSelectElement).value;
        if (!val) Swal.showValidationMessage('Selecciona un estado');
        return val;
      },
    });

    const status = value as SubscriptionStatus | undefined;
    if (!status) return;

    // ✅ FIX: el service espera un STRING, no un objeto
    this.subsService.updateStatus(s.uuid, status).subscribe({
      next: () => {
        Swal.fire('OK', 'Estado actualizado', 'success');
        this.fetch();
      },
      error: (err) => {
        const msg = err?.error?.message || 'No se pudo actualizar el estado';
        Swal.fire('Error', msg, 'error');
      },
    });
  }

  /**
   * ✅ TU BACK: PUT /subscriptions/dates/:uuid
   * y SOLO actualiza endDate (no startDate)
   */
  async changeEndDate(s: AdminSubscriptionRow): Promise<void> {
    const { value: formValues } = await Swal.fire({
      title: 'Actualizar fecha fin',
      html: `
        <div class="text-left">
          <label>Fin</label>
          <input id="swal-end" type="date" class="form-control" value="${s.endDate || ''}" />
          <small class="text-muted">El backend solo actualiza endDate.</small>
        </div>
      `,
      showCancelButton: true,
      confirmButtonText: 'Guardar',
      preConfirm: () => {
        const endDate = (document.getElementById('swal-end') as HTMLInputElement)
          .value;

        if (!endDate) {
          Swal.showValidationMessage('Debes seleccionar la fecha fin');
          return;
        }

        return { endDate };
      },
    });

    if (!formValues) return;

    this.subsService.updateDates(s.uuid, { endDate: formValues.endDate }).subscribe({
      next: () => {
        Swal.fire('OK', 'Fecha fin actualizada', 'success');
        this.fetch();
      },
      error: (err) => {
        const msg = err?.error?.message || 'No se pudo actualizar la fecha fin';
        Swal.fire('Error', msg, 'error');
      },
    });
  }
}