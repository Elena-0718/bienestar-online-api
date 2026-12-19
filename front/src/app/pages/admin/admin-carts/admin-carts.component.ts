import { Component, OnInit } from '@angular/core';
import Swal from 'sweetalert2';
import {
  AdminCartsService,
  AdminCartRow,
  AdminCartDetailResponse,
  CartStatus,
  AdminCartDetailRow,
} from 'src/app/services/admin-carts.service';

type StatusFilter = 'ALL' | CartStatus;

@Component({
  selector: 'app-admin-carts',
  templateUrl: './admin-carts.component.html',
  styleUrls: ['./admin-carts.component.scss'],
})
export class AdminCartsComponent implements OnInit {
  loading = true;

  carts: AdminCartRow[] = [];
  filtered: AdminCartRow[] = [];

  searchTerm = '';
  statusFilter: StatusFilter = 'ALL';

  constructor(private cartsService: AdminCartsService) {}

  ngOnInit(): void {
    this.fetch();
  }

  private toNumber(value: any): number {
    const n = Number(value);
    return Number.isFinite(n) ? n : 0;
  }

  private toIso(value: any): string {
    if (!value) return '';
    try {
      return String(value);
    } catch {
      return '';
    }
  }

  fetch(): void {
    this.loading = true;

    this.cartsService.getAll().subscribe({
      next: (res: any) => {
        const data = res?.data ?? res ?? [];
        const rows = Array.isArray(data) ? data : [];

        this.carts = rows.map((c: any): AdminCartRow => ({
          uuid: c.uuid,
          status: (c.status || 'ACTIVE') as CartStatus,

          subtotal: this.toNumber(c.subtotal),
          tax: this.toNumber(c.tax),
          discount: this.toNumber(c.discount),
          total: this.toNumber(c.total),
          currency: c.currency || 'COP',

          createdAt: this.toIso(c.createdAt),
          updatedAt: this.toIso(c.updatedAt),
          closedAt: c.closedAt ? this.toIso(c.closedAt) : null,

          user: c.user
            ? {
                uuid: c.user.uuid,
                email: c.user.email,
              }
            : null,
        }));

        this.applyFilters();
        this.loading = false;
      },
      error: (err) => {
        console.error(err);
        this.loading = false;
        Swal.fire('Error', 'No se pudieron cargar carritos', 'error');
      },
    });
  }

  applyFilters(): void {
    const term = (this.searchTerm || '').toLowerCase().trim();

    this.filtered = this.carts.filter((c) => {
      const byStatus =
        this.statusFilter === 'ALL' ? true : c.status === this.statusFilter;

      const byTerm = !term
        ? true
        : (c.uuid || '').toLowerCase().includes(term) ||
          (c.user?.uuid || '').toLowerCase().includes(term) ||
          (c.user?.email || '').toLowerCase().includes(term);

      return byStatus && byTerm;
    });
  }

  onReload(): void {
    this.fetch();
  }

  async viewDetail(cart: AdminCartRow): Promise<void> {
    this.loading = true;

    this.cartsService.getByUuid(cart.uuid).subscribe({
      next: (res: any) => {
        this.loading = false;

        const data: AdminCartDetailResponse = (res?.data ?? res) as any;

        const details: AdminCartDetailRow[] = Array.isArray(data?.cartDetails)
          ? data.cartDetails
          : [];

        const itemsHtml =
          details.length > 0
            ? details
                .map((d) => {
                  const productName = d.product?.name ?? 'Producto';
                  const productUuid = d.product?.uuid ?? '-';
                  const qty = d.quantity ?? 0;
                  const unit = d.unitPrice ?? 0;
                  const sub = d.subtotal ?? 0;

                  const img =
                    d.product?.images?.length
                      ? `<img src="${d.product.images[0]}" style="width:40px;height:40px;border-radius:8px;object-fit:cover;margin-right:10px;" />`
                      : '';

                  return `
                    <div style="display:flex;justify-content:space-between;align-items:flex-start;border-bottom:1px solid #eee;padding:10px 0;">
                      <div style="display:flex;align-items:flex-start;">
                        ${img}
                        <div>
                          <div><strong>${productName}</strong></div>
                          <div style="font-size:12px;color:#777">${productUuid}</div>
                          <div style="font-size:12px;color:#777">Cantidad: ${qty}</div>
                        </div>
                      </div>
                      <div style="text-align:right;font-size:12px;color:#555">
                        <div>Unit: ${unit}</div>
                        <div><strong>Subtotal: ${sub}</strong></div>
                      </div>
                    </div>
                  `;
                })
                .join('')
            : `<div style="color:#777">Carrito sin productos</div>`;

        Swal.fire({
          title: 'Detalle del carrito',
          width: 900,
          html: `
            <div style="text-align:left">
              <div><strong>UUID:</strong> ${data.uuid}</div>
              <div><strong>Status:</strong> ${data.status}</div>
              <div><strong>Usuario:</strong> ${
                data.user?.email || data.user?.uuid || '-'
              }</div>

              <hr/>
              <div style="display:flex;gap:12px;flex-wrap:wrap;font-size:13px;">
                <div><strong>Subtotal:</strong> ${data.subtotal} ${data.currency}</div>
                <div><strong>Tax:</strong> ${data.tax} ${data.currency}</div>
                <div><strong>Discount:</strong> ${data.discount} ${data.currency}</div>
                <div><strong>Total:</strong> ${data.total} ${data.currency}</div>
              </div>

              <hr/>
              ${itemsHtml}
            </div>
          `,
          confirmButtonText: 'Cerrar',
        });
      },
      error: (err) => {
        console.error(err);
        this.loading = false;
        Swal.fire('Error', 'No se pudo cargar el detalle del carrito', 'error');
      },
    });
  }
}