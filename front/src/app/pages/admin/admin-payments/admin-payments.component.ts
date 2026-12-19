import { Component, OnInit } from '@angular/core';
import Swal from 'sweetalert2';
import {
  AdminPaymentsService,
  PaymentStatus,
} from 'src/app/services/admin-payments.service';

type StatusFilter = 'ALL' | PaymentStatus;

interface AdminPaymentRow {
  uuid: string;
  status: PaymentStatus;
  total: number | null;
  method: string;
  createdAt: string | null;

  userEmail: string;
  userUuid: string;

  // Para distinguir: pago de plan o de order
  planName?: string | null;
  planType?: string | null;
  orderUuid?: string | null;
}

@Component({
  selector: 'app-admin-payments',
  templateUrl: './admin-payments.component.html',
  styleUrls: ['./admin-payments.component.scss'],
})
export class AdminPaymentsComponent implements OnInit {
  loading = true;

  payments: AdminPaymentRow[] = [];
  filtered: AdminPaymentRow[] = [];

  searchTerm = '';
  statusFilter: StatusFilter = 'ALL';

  paymentStatuses: PaymentStatus[] = ['PENDING', 'CONFIRMED', 'REJECTED', 'CANCELED'];

  constructor(private paymentsService: AdminPaymentsService) {}

  ngOnInit(): void {
    this.fetch();
  }

  fetch(): void {
    this.loading = true;
    this.paymentsService.getAll().subscribe({
      next: (res: any) => {
        const data = res?.data ?? res ?? [];
        const rows = Array.isArray(data) ? data : [];

        this.payments = rows.map((p: any): AdminPaymentRow => ({
          uuid: p.uuid,
          status: (p.status || 'PENDING') as PaymentStatus,
          total: p.total != null ? Number(p.total) : null,
          method: p.method || '-',
          createdAt: p.createdAt ? String(p.createdAt) : null,

          userEmail: p.user?.email ?? '',
          userUuid: p.user?.uuid ?? '',

          planName: p.plan?.name ?? null,
          planType: p.plan?.type ?? null,
          orderUuid: p.order?.uuid ?? null,
        }));

        this.applyFilters();
        this.loading = false;
      },
      error: (err) => {
        console.error(err);
        this.loading = false;
        Swal.fire('Error', 'No se pudieron cargar los pagos', 'error');
      },
    });
  }

  applyFilters(): void {
    const term = (this.searchTerm || '').toLowerCase().trim();
    this.filtered = this.payments.filter((p) => {
      const byStatus = this.statusFilter === 'ALL' ? true : p.status === this.statusFilter;

      const byTerm = !term
        ? true
        : (p.uuid || '').toLowerCase().includes(term) ||
          (p.userEmail || '').toLowerCase().includes(term) ||
          (p.userUuid || '').toLowerCase().includes(term) ||
          (p.orderUuid || '').toLowerCase().includes(term) ||
          (p.planName || '').toLowerCase().includes(term);

      return byStatus && byTerm;
    });
  }

  onReload(): void {
    this.fetch();
  }

  async viewDetail(p: AdminPaymentRow): Promise<void> {
    try {
      this.loading = true;
      const res = await this.paymentsService.getByUuid(p.uuid).toPromise();
      const pay = res?.data ?? res;
      this.loading = false;

      const planInfo = pay?.plan
        ? `${pay.plan.name} (${pay.plan.type})`
        : '-';

      const orderInfo = pay?.order?.uuid ? pay.order.uuid : '-';

      Swal.fire({
        title: 'Detalle de Pago',
        width: 800,
        html: `
          <div style="text-align:left">
            <div><strong>UUID:</strong> ${pay?.uuid || p.uuid}</div>
            <div><strong>Status:</strong> ${pay?.status || p.status}</div>
            <div><strong>Total:</strong> ${pay?.total ?? p.total ?? '-'}</div>
            <div><strong>Método:</strong> ${pay?.method || p.method || '-'}</div>
            <div><strong>Referencia:</strong> ${pay?.reference || '-'}</div>
            <div><strong>PaidAt:</strong> ${pay?.paidAt ? String(pay.paidAt) : '-'}</div>
            <hr/>
            <div><strong>Usuario:</strong> ${(pay?.user?.email || p.userEmail || p.userUuid || '-')}</div>
            <div><strong>Plan:</strong> ${planInfo}</div>
            <div><strong>Orden:</strong> ${orderInfo}</div>
          </div>
        `,
        confirmButtonText: 'Cerrar',
      });
    } catch (err) {
      console.error(err);
      this.loading = false;
      Swal.fire('Error', 'No se pudo cargar el detalle del pago', 'error');
    }
  }

  confirmPayment(p: AdminPaymentRow): void {
    this.paymentsService.confirm(p.uuid).subscribe({
      next: () => {
        Swal.fire(
          'OK',
          'Pago confirmado. Si era plan, la suscripción quedó activa en la BD.',
          'success',
        );
        this.fetch();
      },
      error: (err) => {
        const msg = err?.error?.message || 'No se pudo confirmar';
        Swal.fire('Error', msg, 'error');
      },
    });
  }

  async changeStatus(p: AdminPaymentRow): Promise<void> {
    const inputOptions = this.paymentStatuses.reduce((acc: any, s) => {
      acc[s] = s;
      return acc;
    }, {});

    const { value: status } = await Swal.fire({
      title: 'Actualizar estado de pago',
      input: 'select',
      inputOptions,
      inputValue: p.status,
      showCancelButton: true,
      confirmButtonText: 'Guardar',
      preConfirm: () => {
        const s = (Swal.getInput() as unknown as HTMLSelectElement).value;
        if (!s) Swal.showValidationMessage('Selecciona un estado');
        return s;
      },
    });

    if (!status) return;

    this.paymentsService.updateStatus(p.uuid, { status }).subscribe({
      next: () => {
        Swal.fire('OK', 'Estado actualizado', 'success');
        this.fetch();
      },
      error: (err) => {
        const msg = err?.error?.message || 'No se pudo actualizar';
        Swal.fire('Error', msg, 'error');
      },
    });
  }

  async markRejected(p: AdminPaymentRow): Promise<void> {
    const ok = await Swal.fire({
      title: '¿Marcar pago como REJECTED?',
      text: 'Esto ejecuta DELETE /payments/delete/:uuid (soft delete)',
      icon: 'warning',
      showCancelButton: true,
      confirmButtonText: 'Sí, rechazar',
      cancelButtonText: 'Cancelar',
    });

    if (!ok.isConfirmed) return;

    this.paymentsService.deleteFail(p.uuid).subscribe({
      next: () => {
        Swal.fire('Listo', 'Pago marcado como REJECTED', 'success');
        this.fetch();
      },
      error: (err) => {
        const msg = err?.error?.message || 'No se pudo marcar como REJECTED';
        Swal.fire('Error', msg, 'error');
      },
    });
  }
}