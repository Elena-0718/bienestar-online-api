import { Component, OnInit } from '@angular/core';
import Swal from 'sweetalert2';
import { AdminOrdersService, OrderStatus } from 'src/app/services/admin-orders.service';
import { AdminOrderDetailsService } from 'src/app/services/admin-order-details.service';

type StatusFilter = 'ALL' | OrderStatus;

interface AdminOrderRow {
  uuid: string;
  status: OrderStatus;

  subtotal: number;
  discount: number;
  iva: number;
  deliveryCost: number;
  total: number;

  shippingAddress: string | null;
  shippingPhone: string | null;

  createdAt: string | null;

  userUuid: string;
  userEmail: string;

  paymentStatus?: string | null;
  deliveryStatus?: string | null;
}

@Component({
  selector: 'app-admin-orders',
  templateUrl: './admin-orders.component.html',
  styleUrls: ['./admin-orders.component.scss'],
})
export class AdminOrdersComponent implements OnInit {
  loading = true;

  orders: AdminOrderRow[] = [];
  filtered: AdminOrderRow[] = [];

  searchTerm = '';
  statusFilter: StatusFilter = 'ALL';

  readonly orderStatuses: OrderStatus[] = [
    'CREATED',
    'PAID',
    'SHIPPED',
    'DELIVERED',
    'CANCELED',
  ];

  constructor(
    private ordersService: AdminOrdersService,
    private orderDetailsService: AdminOrderDetailsService,
  ) {}

  ngOnInit(): void {
    this.fetch();
  }

  private toDateTime(value: any): string | null {
    if (!value) return null;
    try {
      const s = String(value);
      // si viene ISO, lo mostramos recortado
      return s.length >= 19 ? s.slice(0, 19).replace('T', ' ') : s;
    } catch {
      return null;
    }
  }

  private num(value: any): number {
    const n = Number(value);
    return Number.isFinite(n) ? n : 0;
  }

  fetch(): void {
    this.loading = true;

    this.ordersService.getAll().subscribe({
      next: (res: any) => {
        const data = res?.data ?? res ?? [];
        const rows = Array.isArray(data) ? data : [];

        this.orders = rows.map((o: any): AdminOrderRow => ({
          uuid: o.uuid,

          status: (o.status || 'CREATED') as OrderStatus,

          subtotal: this.num(o.subtotal),
          discount: this.num(o.discount),
          iva: this.num(o.iva),
          deliveryCost: this.num(o.deliveryCost),
          total: this.num(o.total),

          shippingAddress: o.shippingAddress ?? null,
          shippingPhone: o.shippingPhone ?? null,

          createdAt: this.toDateTime(o.createdAt ?? o.created_at),

          userUuid: o.user?.uuid ?? '',
          userEmail: o.user?.email ?? '',

          paymentStatus: o.payment?.status ?? null,
          deliveryStatus: o.delivery?.status ?? null,
        }));

        this.applyFilters();
        this.loading = false;
      },
      error: (err) => {
        console.error(err);
        this.loading = false;
        Swal.fire('Error', 'No se pudieron cargar las órdenes', 'error');
      },
    });
  }

  applyFilters(): void {
    const term = (this.searchTerm || '').toLowerCase().trim();

    this.filtered = this.orders.filter((o) => {
      const byStatus = this.statusFilter === 'ALL' ? true : o.status === this.statusFilter;

      const byTerm = !term
        ? true
        : (o.uuid || '').toLowerCase().includes(term) ||
          (o.userEmail || '').toLowerCase().includes(term) ||
          (o.userUuid || '').toLowerCase().includes(term);

      return byStatus && byTerm;
    });
  }

  onReload(): void {
    this.fetch();
  }

  async viewDetail(o: AdminOrderRow): Promise<void> {
    this.loading = true;

    this.ordersService.getByUuid(o.uuid).subscribe({
      next: async (res: any) => {
        const data = res?.data ?? res;

        // 1) Preferimos orderDetails desde /orders/:uuid
        let details = Array.isArray(data?.orderDetails) ? data.orderDetails : [];

        // 2) Fallback: si no vienen, pedimos /order-details/admin/:uuid
        if (!details.length) {
          try {
            const odRes = await this.orderDetailsService.getAdminDetails(o.uuid).toPromise();
            details = odRes?.data ?? odRes ?? [];
          } catch (e) {
            details = [];
          }
        }

        this.loading = false;

        const itemsHtml =
          Array.isArray(details) && details.length
            ? details
                .map((d: any) => {
                  const name = d.product?.name ?? 'Producto';
                  const qty = this.num(d.quantity);
                  const unit = this.num(d.unitPrice);
                  const sub = this.num(d.subtotal);

                  return `
                    <div style="display:flex;justify-content:space-between;border-bottom:1px solid #eee;padding:8px 0;">
                      <div style="max-width:70%;">
                        <strong>${name}</strong><br/>
                        <small class="text-muted">Cant: ${qty} · Unit: ${unit}</small>
                      </div>
                      <div>
                        <small class="text-muted">Subtotal: ${sub}</small>
                      </div>
                    </div>
                  `;
                })
                .join('')
            : `<div class="text-muted">Sin detalles de compra</div>`;

        Swal.fire({
          title: 'Detalle de Orden',
          width: 900,
          html: `
            <div style="text-align:left">
              <div><strong>UUID:</strong> ${data?.uuid ?? o.uuid}</div>
              <div><strong>Estado:</strong> ${data?.status ?? o.status}</div>
              <div><strong>Creada:</strong> ${this.toDateTime(data?.createdAt ?? o.createdAt) ?? '-'}</div>

              <hr/>

              <div><strong>Usuario:</strong> ${(data?.user?.email ?? o.userEmail ?? '-')}</div>
              <div><strong>User UUID:</strong> ${(data?.user?.uuid ?? o.userUuid ?? '-')}</div>

              <hr/>

              <div><strong>Envío:</strong></div>
              <div>Dirección: ${data?.shippingAddress ?? o.shippingAddress ?? '-'}</div>
              <div>Teléfono: ${data?.shippingPhone ?? o.shippingPhone ?? '-'}</div>

              <hr/>

              <div><strong>Totales:</strong></div>
              <div>Subtotal: ${this.num(data?.subtotal ?? o.subtotal)}</div>
              <div>Descuento: ${this.num(data?.discount ?? o.discount)}</div>
              <div>IVA: ${this.num(data?.iva ?? o.iva)}</div>
              <div>Envío: ${this.num(data?.deliveryCost ?? o.deliveryCost)}</div>
              <div><strong>Total: ${this.num(data?.total ?? o.total)}</strong></div>

              <hr/>

              <div><strong>Pago:</strong> ${(data?.payment?.status ?? o.paymentStatus ?? '-')}</div>
              <div><strong>Delivery:</strong> ${(data?.delivery?.status ?? o.deliveryStatus ?? '-')}</div>

              <hr/>

              <div><strong>Items:</strong></div>
              ${itemsHtml}
            </div>
          `,
          confirmButtonText: 'Cerrar',
        });
      },
      error: (err) => {
        console.error(err);
        this.loading = false;
        Swal.fire('Error', 'No se pudo cargar el detalle de la orden', 'error');
      },
    });
  }

  async changeStatus(o: AdminOrderRow): Promise<void> {
    const inputOptions = this.orderStatuses.reduce((acc: any, st) => {
      acc[st] = st;
      return acc;
    }, {});

    const { value: status } = await Swal.fire({
      title: 'Actualizar estado',
      input: 'select',
      inputOptions,
      inputValue: o.status,
      showCancelButton: true,
      confirmButtonText: 'Guardar',
      preConfirm: () => {
        const val = (Swal.getInput() as unknown as HTMLSelectElement).value as OrderStatus;
        if (!val) Swal.showValidationMessage('Selecciona un estado');
        return val;
      },
    });

    if (!status) return;

    this.ordersService.updateStatus(o.uuid, { status }).subscribe({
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

  async cancel(o: AdminOrderRow): Promise<void> {
    const ok = await Swal.fire({
      title: '¿Cancelar orden?',
      text: 'Esto marcará la orden como CANCELED',
      icon: 'warning',
      showCancelButton: true,
      confirmButtonText: 'Sí, cancelar',
      cancelButtonText: 'No',
    });

    if (!ok.isConfirmed) return;

    this.ordersService.cancel(o.uuid).subscribe({
      next: () => {
        Swal.fire('OK', 'Orden cancelada', 'success');
        this.fetch();
      },
      error: (err) => {
        const msg = err?.error?.message || 'No se pudo cancelar la orden';
        Swal.fire('Error', msg, 'error');
      },
    });
  }
}