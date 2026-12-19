import { Component, OnInit } from '@angular/core';
import { ConsultationService } from 'src/app/services/consultations.service';
import { AuthService } from 'src/app/services/auth.service';

type UiStatus = 'SCHEDULED' | 'COMPLETED' | 'CANCELED' | 'NO_SHOW';

@Component({
  selector: 'app-professional-agenda',
  templateUrl: './professional-agenda.component.html',
  styleUrls: ['./professional-agenda.component.scss']
})
export class ProfessionalAgendaComponent implements OnInit {
  loading = true;

  professionalUuid = '';
  consultations: any[] = [];
  filtered: any[] = [];

  // filtros UI
  statusFilter: UiStatus | 'ALL' = 'SCHEDULED';
  searchTerm = '';

  // videollamada
  showCallWidget = false;
  meetingUrl: string | null = null;
  meetingTitle = '';

  constructor(
    private consultationService: ConsultationService,
    private authService: AuthService
  ) {}

  ngOnInit(): void {
    this.loadProfessionalAndConsultations();
  }

  loadProfessionalAndConsultations(): void {
    this.loading = true;

    this.authService.getCurrentUser().subscribe({
      next: (res: any) => {
        const user = res?.data || res;
        this.professionalUuid = user?.uuid;

        if (!this.professionalUuid) {
          console.error('No se detectó uuid de profesional');
          this.loading = false;
          return;
        }

        this.fetchConsultations();
      },
      error: (err) => {
        console.error('Error obteniendo profesional actual', err);
        this.loading = false;
      }
    });
  }

  fetchConsultations(): void {
    this.consultationService.getConsultationsByProfessional(this.professionalUuid).subscribe({
      next: (res: any) => {
        const data = res?.data || res || [];
        const rows = Array.isArray(data) ? data : [];

        this.consultations = rows.map((c: any) => ({
          uuid: c.uuid || c.Consultation_uuid,
          type: c.type || c.Consultation_type,
          scheduledAt: c.scheduledAt || c.Consultation_scheduledAt,
          status: c.status || c.Consultation_status,
          meetingUrl: c.meetingUrl || c.Consultation_meetingUrl,
          user: c.user || c.Consultation__Consultation_user || null,
          userName: c?.Consultation__Consultation_user_fullName || c?.user?.fullName || 'Usuario',
          userEmail: c?.Consultation__Consultation_user_email || c?.user?.email || '',
        }));

        this.applyFilters();
        this.loading = false;
      },
      error: (err) => {
        console.error('Error cargando agenda', err);
        this.loading = false;
      }
    });
  }

  applyFilters(): void {
    const term = (this.searchTerm || '').toLowerCase().trim();

    this.filtered = this.consultations.filter(c => {
      const byStatus = this.statusFilter === 'ALL' ? true : c.status === this.statusFilter;
      const byTerm = !term
        ? true
        : (c.uuid || '').toLowerCase().includes(term)
          || (c.userName || '').toLowerCase().includes(term)
          || (c.userEmail || '').toLowerCase().includes(term);

      return byStatus && byTerm;
    });
  }

  onReload(): void {
    this.fetchConsultations();
  }

  connect(c: any): void {
    const uuid = c?.uuid;

    if (!uuid) {
      alert('No se encontró uuid de la cita.');
      return;
    }

    // ✅ Importante: aunque meetingUrl no venga en la lista,
    // lo pedimos al backend con /:uuid/join
    this.consultationService.joinConsultation(uuid).subscribe({
      next: (res: any) => {
        const payload = res?.data || res;

        const url =
          payload?.meetingUrl ||
          payload?.Consultation_meetingUrl ||
          c?.meetingUrl ||
          null;

        if (!url) {
          alert('No se pudo obtener meetingUrl. Revisa que el backend lo genere y lo retorne en /join.');
          return;
        }

        this.meetingUrl = url;
        this.meetingTitle = `${c.type} • ${c.userName}`;
        this.showCallWidget = true;

        // ✅ opcional: sincroniza meetingUrl en el array local
        c.meetingUrl = url;
      },
      error: (err) => {
        const msg = err?.error?.message || 'No fue posible conectarse a la videollamada.';
        alert(msg);
      }
    });
  }

  closeCall(): void {
    this.showCallWidget = false;
    this.meetingUrl = null;
    this.meetingTitle = '';
  }
}