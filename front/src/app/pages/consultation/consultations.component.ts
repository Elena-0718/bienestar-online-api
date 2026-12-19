import { Component, OnInit } from '@angular/core';
import { ConsultationService } from 'src/app/services/consultations.service';
import { AuthService } from 'src/app/services/auth.service';
import Swal from 'sweetalert2';

type UiStatus = 'SCHEDULED' | 'COMPLETED' | 'CANCELED' | 'NO_SHOW';

@Component({
  selector: 'app-consultations',
  templateUrl: './consultations.component.html',
  styleUrls: ['./consultations.component.scss'],
})
export class ConsultationsComponent implements OnInit {
  consultas: any[] = [];
  ultimaCita: any = null;

  loading = false;
  userPlanType: string = 'FREE';
  userId: string = '';

  // ✅ videollamada (igual que profesional)
  showCallWidget = false;
  meetingUrl: string | null = null;
  meetingTitle = '';

  constructor(
    private consultationService: ConsultationService,
    private authService: AuthService,
  ) {}

  ngOnInit(): void {
    this.cargarDatosIniciales();
  }

  private cargarDatosIniciales(): void {
    this.loading = true;
    this.authService.getCurrentUser().subscribe({
      next: (res: any) => {
        const user = res?.data || res;
        this.userPlanType = user?.planType || 'FREE';
        this.userId = user?.uuid || '';
        this.loading = false;
      },
      error: () => (this.loading = false),
    });
  }

  // ============================================================
  // ✅ NORMALIZAR A SLOTS DE 20 MIN (00/20/40)
  // ============================================================
  private normalizeTo20MinSlot(date: Date): Date {
    const d = new Date(date);
    d.setSeconds(0, 0);

    const minutes = d.getMinutes();
    const snapped = Math.floor(minutes / 20) * 20;
    d.setMinutes(snapped);

    return d;
  }

  // ============================================================
  // ✅ AGENDAR (datetime-local cada 20 min)
  // ============================================================
  async abrirModalAgendar() {
    if (!this.userId || this.userPlanType === 'FREE') {
      Swal.fire('Atención', 'Debes tener un plan activo para agendar.', 'warning');
      return;
    }

    const { value: formValues } = await Swal.fire({
      title: 'Agendar Nueva Consulta',
      html: `
        <div class="text-left">
          <label>Tipo de Servicio:</label>
          <select id="swal-type" class="form-control mb-3">
            <option value="NUTRITION">Nutricionista</option>
            <option value="FITNESS">Entrenador Fitness</option>
          </select>

          <label>Fecha y Hora (cada 20 min):</label>
          <input type="datetime-local" id="swal-date" class="form-control" step="1200">

          <small class="text-muted">
            Las citas se agendan automáticamente en bloques de 20 minutos (:00, :20, :40).
          </small>
        </div>
      `,
      showCancelButton: true,
      confirmButtonText: 'Confirmar Cita',
      preConfirm: () => {
        const type = (document.getElementById('swal-type') as HTMLSelectElement).value;
        const dateInput = (document.getElementById('swal-date') as HTMLInputElement).value;

        if (!dateInput) return Swal.showValidationMessage('Selecciona una fecha');

        const date = this.normalizeTo20MinSlot(new Date(dateInput));

        // ✅ Tu lógica actual fija (si luego lo cambias por selector real, listo)
        const professionalUuid =
          type === 'NUTRITION'
            ? '86c66f0b-44eb-4c2e-9ec8-b84468e3f901'
            : '8c1abbbd-b92a-4583-91f1-df28ab004c2b';

        return {
          type,
          scheduledAt: date.toISOString(),
          professionalUuid,
        };
      },
    });

    if (formValues) {
      this.loading = true;
      this.consultationService.createConsultation(formValues).subscribe({
        next: (res: any) => {
          this.loading = false;
          this.ultimaCita = res?.data || res;
          Swal.fire('¡Éxito!', 'Cita agendada correctamente', 'success');
        },
        error: (err) => {
          this.loading = false;
          const msg = err.error?.message || 'El horario seleccionado no está disponible.';
          Swal.fire('Cita ya asignada', msg, 'error');
        },
      });
    }
  }

  // ============================================================
  // ✅ CANCELAR
  // ============================================================
  cancelarCita(uuid: string) {
    Swal.fire({
      title: '¿Cancelar cita?',
      text: 'Esta acción no se puede deshacer',
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#f5365c',
      confirmButtonText: 'Sí, cancelar',
      cancelButtonText: 'Volver',
    }).then((result) => {
      if (result.isConfirmed) {
        this.loading = true;
        this.consultationService.updateConsultation(uuid, { status: 'CANCELED' }).subscribe({
          next: () => {
            this.loading = false;
            Swal.fire('Cancelada', 'La cita ha sido cancelada.', 'success');
            this.verHistorial();
          },
          error: (err) => {
            this.loading = false;
            const msg = err.error?.message || 'No se pudo cancelar.';
            Swal.fire('Atención', msg, 'error');
          },
        });
      }
    });
  }

  // ============================================================
  // ✅ MODIFICAR (cada 20 min)
  // Mantengo tu regla de 24h (la valida el backend)
  // ============================================================
  async modificarCita(uuid: string) {
    const { value: nuevaFecha } = await Swal.fire({
      title: 'Modificar Fecha',
      html: `
        <label>Nueva Fecha (cada 20 min):</label>
        <input type="datetime-local" id="swal-edit-date" class="form-control" step="1200">
      `,
      showCancelButton: true,
      confirmButtonText: 'Actualizar',
      preConfirm: () => {
        const dateInput = (document.getElementById('swal-edit-date') as HTMLInputElement).value;
        if (!dateInput) return Swal.showValidationMessage('Selecciona una fecha');

        const date = this.normalizeTo20MinSlot(new Date(dateInput));
        return date.toISOString();
      },
    });

    if (nuevaFecha) {
      this.loading = true;
      this.consultationService.updateConsultation(uuid, { scheduledAt: nuevaFecha }).subscribe({
        next: () => {
          this.loading = false;
          Swal.fire('Actualizada', 'La cita ha sido modificada.', 'success');
          this.verHistorial();
        },
        error: (err) => {
          this.loading = false;
          const msg = err.error?.message || 'El horario seleccionado no está disponible.';
          Swal.fire('Cita ya asignada', msg, 'error');
        },
      });
    }
  }

  // ============================================================
  // ✅ CONECTARSE (USER) - entra al meeting dentro de la app
  // Usa /consultations/:uuid/join para obtener meetingUrl “seguro”
  // ============================================================
  connectToCall(consultation: any): void {
    const uuid = consultation?.uuid || consultation?.Consultation_uuid;
    if (!uuid) {
      Swal.fire('Error', 'No se detectó el uuid de la consulta.', 'error');
      return;
    }

    this.consultationService.joinConsultation(uuid).subscribe({
      next: (res: any) => {
        const data = res?.data || res;

        const meetingUrl =
          data?.meetingUrl ||
          consultation?.meetingUrl ||
          consultation?.Consultation_meetingUrl ||
          null;

        if (!meetingUrl) {
          Swal.fire('Atención', 'Esta cita no tiene meetingUrl generado.', 'warning');
          return;
        }

        const type = consultation?.type || consultation?.Consultation_type || 'CONSULTA';
        const profName =
          consultation?.professionalName ||
          consultation?.Consultation__Consultation_professional_fullName ||
          consultation?.professional?.fullName ||
          'Profesional';

        this.meetingUrl = meetingUrl;
        this.meetingTitle = `${type} • ${profName}`;
        this.showCallWidget = true;
      },
      error: (err) => {
        const msg = err?.error?.message || 'No fue posible unirse a la reunión.';
        Swal.fire('Error', msg, 'error');
      },
    });
  }

  closeCall(): void {
    this.showCallWidget = false;
    this.meetingUrl = null;
    this.meetingTitle = '';
  }

  // ============================================================
  // ✅ HISTORIAL
  // - muestra estado real
  // - botones: editar/cancelar solo si NO cancelada
  // - botón "Conectarse" solo si SCHEDULED
  // ============================================================
  verHistorial() {
    this.loading = true;

    this.consultationService.getMyConsultations().subscribe({
      next: (res: any) => {
        this.loading = false;

        const data = res?.data || res;
        this.consultas = Array.isArray(data) ? data : [];

        // Para usar onclick dentro del HTML de SweetAlert:
        (window as any).angularComponent = this;

        const historialHtml = this.consultas
          .map((c: any) => {
            const uuid = c.uuid || c.Consultation_uuid;
            const status: UiStatus = c.status || c.Consultation_status;

            const isCancelled = status === 'CANCELED';
            const isScheduled = status === 'SCHEDULED';

            const dateObj = new Date(c.scheduledAt || c.Consultation_scheduledAt);
            const dateString = `${dateObj.toLocaleDateString()} ${dateObj
              .getHours()
              .toString()
              .padStart(2, '0')}:${dateObj.getMinutes().toString().padStart(2, '0')}`;

            const badgeClass =
              status === 'SCHEDULED'
                ? 'badge-primary'
                : status === 'COMPLETED'
                  ? 'badge-success'
                  : status === 'CANCELED'
                    ? 'badge-danger'
                    : 'badge-warning';

            return `
              <div style="text-align:left; border-bottom:1px solid #eee; padding:10px; display:flex; justify-content:space-between; align-items:center; gap:12px;">
                <div style="min-width: 180px;">
                  <strong>${c.type || c.Consultation_type}</strong><br>
                  <small>${dateString}</small><br>
                  <span class="badge ${badgeClass}">${status}</span>
                </div>

                <div style="display:flex; gap:6px; align-items:center;">
                  ${isScheduled ? `
                    <button
                      onclick="window.angularComponent.connectFromHistory('${uuid}')"
                      class="btn btn-sm btn-success"
                      style="padding:5px 10px;">
                      <i class="fas fa-video"></i>
                    </button>
                  ` : ''}

                  ${isCancelled ? '' : `
                    <button onclick="window.angularComponent.modificarCita('${uuid}')"
                      class="btn btn-sm btn-info"
                      style="padding:5px 10px;">
                      <i class="fas fa-edit"></i>
                    </button>

                    <button onclick="window.angularComponent.cancelarCita('${uuid}')"
                      class="btn btn-sm btn-danger"
                      style="padding:5px 10px;">
                      <i class="fas fa-trash"></i>
                    </button>
                  `}
                </div>
              </div>
            `;
          })
          .join('');

        Swal.fire({
          title: 'Mi Historial de Citas',
          html: `<div style="max-height: 420px; overflow-y: auto;">${historialHtml || 'No tienes citas aún.'}</div>`,
          confirmButtonText: 'Cerrar',
          customClass: { confirmButton: 'btn btn-primary' },
        });
      },
      error: () => {
        this.loading = false;
        Swal.fire('Error', 'No se pudo cargar el historial.', 'error');
      },
    });
  }

  // Helper para el botón inline del historial
  connectFromHistory(uuid: string): void {
    const c = this.consultas.find((x: any) => (x.uuid || x.Consultation_uuid) === uuid) || { uuid };
    this.connectToCall(c);
    Swal.close();
  }
}