import { Component, OnInit } from '@angular/core';
import Swal from 'sweetalert2';
import {
  AdminDeliveriesService,
  DeliveryStatus,
} from 'src/app/services/admin-deliveries.service';

type StatusFilter = 'ALL' | DeliveryStatus;

interface AdminDeliveryRow {
  uuid: string;
  status: DeliveryStatus;

  address: string;
  phoneNumber: string;

  shippedAt: string | null;
  deliveredAt: string | null;

  createdAt: string | null;
  updatedAt: string | null;

  orderUuid: string;
  orderStatus?: string | null;

  userUuid: string;
  userEmail: string;
}

@Component({
  selector: 'app-admin-deliveries',
  templateUrl: './admin-deliveries.component.html',
  styleUrls: ['./admin-deliveries.component.scss'],
})
export class AdminDeliveriesComponent implements OnInit {
  loading = true;

  deliveries: AdminDeliveryRow[] = [];
  filtered: AdminDeliveryRow[] = [];

  searchTerm = '';
  statusFilter: StatusFilter = 'ALL';

  // ✅ Enum REAL backend
  deliveryStatuses: DeliveryStatus[] = [
    'PENDING',
    'SHIPPED',
    'IN_TRANSIT',
    'DELIVERED',
    'CANCELED',
  ];

  constructor(private deliveriesService: AdminDeliveriesService) {}

  ngOnInit(): void {
    this.fetch();
  }

  private toDateTime(value: any): string | null {
    if (!value) return null;
    try {
      const s = String(value);
      return s.length >= 19 ? s.slice(0, 19).replace('T', ' ') : s;
    } catch {
      return null;
    }
  }

  fetch(): void {
    this.loading = true;

    this.deliveriesService.getAll().subscribe({
      next: (res: any) => {
        const data = res?.data ?? res ?? [];
        const rows = Array.isArray(data) ? data : [];

        this.deliveries = rows.map((d: any): AdminDeliveryRow => ({
          uuid: d.uuid,

          status: (d.status || 'PENDING') as DeliveryStatus,

          address: d.address ?? '',
          phoneNumber: d.phoneNumber ?? d.phone_number ?? '',

          shippedAt: this.toDateTime(d.shippedAt ?? d.shipped_at),
          deliveredAt: this.toDateTime(d.deliveredAt ?? d.delivered_at),

          createdAt: this.toDateTime(d.createdAt ?? d.created_at),
          updatedAt: this.toDateTime(d.updatedAt ?? d.updated_at),

          // ✅ el backend trae relations: ['order', 'order.user']
          orderUuid: d.order?.uuid ?? d.order_uuid ?? '',
          orderStatus: d.order?.status ?? null,

          userUuid: d.order?.user?.uuid ?? '',
          userEmail: d.order?.user?.email ?? '',
        }));

        this.applyFilters();
        this.loading = false;
      },
      error: (err) => {
        console.error(err);
        this.loading = false;
        Swal.fire('Error', 'No se pudieron cargar deliveries', 'error');
      },
    });
  }

  applyFilters(): void {
    const term = (this.searchTerm || '').toLowerCase().trim();

    this.filtered = this.deliveries.filter((d) => {
      const byTerm = !term
        ? true
        : (d.uuid || '').toLowerCase().includes(term) ||
          (d.orderUuid || '').toLowerCase().includes(term) ||
          (d.userUuid || '').toLowerCase().includes(term) ||
          (d.userEmail || '').toLowerCase().includes(term) ||
          (d.address || '').toLowerCase().includes(term);

      const byStatus = this.statusFilter === 'ALL' ? true : d.status === this.statusFilter;

      return byTerm && byStatus;
    });
  }

  onReload(): void {
    this.fetch();
  }

  async viewDetail(d: AdminDeliveryRow): Promise<void> {
    this.loading = true;

    this.deliveriesService.getByUuid(d.uuid).subscribe({
      next: (res: any) => {
        this.loading = false;
        const data = res?.data ?? res;

        const orderUuid = data?.order?.uuid ?? d.orderUuid ?? '-';
        const orderStatus = data?.order?.status ?? d.orderStatus ?? '-';
        const userEmail = data?.order?.user?.email ?? d.userEmail ?? '-';
        const userUuid = data?.order?.user?.uuid ?? d.userUuid ?? '-';

        Swal.fire({
          title: 'Detalle Delivery',
          width: 850,
          html: `
            <div style="text-align:left">
              <div><strong>UUID:</strong> ${data?.uuid ?? d.uuid}</div>
              <div><strong>Status:</strong> ${data?.status ?? d.status}</div>
              <div><strong>Creado:</strong> ${this.toDateTime(data?.createdAt) ?? d.createdAt ?? '-'}</div>
              <div><strong>Actualizado:</strong> ${this.toDateTime(data?.updatedAt) ?? d.updatedAt ?? '-'}</div>
              <hr/>
              <div><strong>Orden:</strong> ${orderUuid}</div>
              <div><strong>Estado Orden:</strong> ${orderStatus}</div>
              <hr/>
              <div><strong>Usuario:</strong> ${userEmail}</div>
              <div><strong>User UUID:</strong> ${userUuid}</div>
              <hr/>
              <div><strong>Dirección:</strong> ${data?.address ?? d.address ?? '-'}</div>
              <div><strong>Teléfono:</strong> ${data?.phoneNumber ?? d.phoneNumber ?? '-'}</div>
              <hr/>
              <div><strong>ShippedAt:</strong> ${this.toDateTime(data?.shippedAt) ?? d.shippedAt ?? '-'}</div>
              <div><strong>DeliveredAt:</strong> ${this.toDateTime(data?.deliveredAt) ?? d.deliveredAt ?? '-'}</div>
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

  async changeStatus(d: AdminDeliveryRow): Promise<void> {
    const inputOptions = this.deliveryStatuses.reduce((acc: any, s) => {
      acc[s] = s;
      return acc;
    }, {});

    const { value: status } = await Swal.fire({
      title: 'Cambiar estado',
      input: 'select',
      inputOptions,
      inputValue: d.status,
      showCancelButton: true,
      confirmButtonText: 'Guardar',
      preConfirm: () => {
        const s = (Swal.getInput() as unknown as HTMLSelectElement).value as DeliveryStatus;
        if (!s) Swal.showValidationMessage('Selecciona un estado');
        return s;
      },
    });

    if (!status) return;

    this.deliveriesService.updateStatus(d.uuid, { status }).subscribe({
      next: () => {
        Swal.fire('OK', 'Estado actualizado', 'success');
        this.fetch();
      },
      error: (err) => {
        const msg = err?.error?.message || 'No se pudo actualizar estado';
        Swal.fire('Error', msg, 'error');
      },
    });
  }

  async create(): Promise<void> {
    const { value } = await Swal.fire({
      title: 'Crear delivery',
      html: `
        <div class="text-left">
          <label>Order UUID</label>
          <input id="order-uuid" class="form-control" placeholder="UUID de la orden" />
          <small class="text-muted">Requiere que el pago esté CONFIRMED y que la orden no tenga delivery.</small>
        </div>
      `,
      showCancelButton: true,
      confirmButtonText: 'Crear',
      preConfirm: () => {
        const order_uuid = (document.getElementById('order-uuid') as HTMLInputElement).value.trim();
        if (!order_uuid) {
          Swal.showValidationMessage('Order UUID es obligatorio');
          return;
        }
        return { order_uuid };
      },
    });

    if (!value) return;

    this.deliveriesService.create(value).subscribe({
      next: () => {
        Swal.fire('OK', 'Delivery creado', 'success');
        this.fetch();
      },
      error: (err) => {
        const msg = err?.error?.message || 'No se pudo crear delivery';
        Swal.fire('Error', msg, 'error');
      },
    });
  }
}