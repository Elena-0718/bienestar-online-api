import { Component, OnInit, EventEmitter, Output } from '@angular/core';
import { ConsultationService } from 'src/app/services/consultations.service';
import { HttpClient } from '@angular/common/http';
import { environment } from '../../../environments/environment';
import { ConsultationStatus, ConsultationType } from 'src/app/models/enums';

@Component({
  selector: 'app-create-consultation',
  templateUrl: './create-consultation.component.html'
})
export class CreateConsultationComponent implements OnInit {
  @Output() consultationCreated = new EventEmitter<void>();

  public professionals: any[] = [];
  public isSubmitting: boolean = false;
  public loadingProfessionals: boolean = false;

  private readonly SLOT_MINUTES = 20;

  public newConsultation = {
    professionalId: '',
    date: '',
    reason: '',
    type: ConsultationType.FITNESS,
    status: ConsultationStatus.SCHEDULED
  };

  public consultationTypes = Object.values(ConsultationType);

  constructor(
    private consultationService: ConsultationService,
    private http: HttpClient
  ) {}

  ngOnInit(): void {
    this.loadProfessionals();
  }

  loadProfessionals(): void {
    this.loadingProfessionals = true;
    this.http.get(`${environment.apiUrl}/professionals`).subscribe({
      next: (res: any) => {
        this.professionals = Array.isArray(res) ? res : (res.data || []);
        this.loadingProfessionals = false;
      },
      error: (err) => {
        console.error('Error cargando profesionales:', err);
        this.loadingProfessionals = false;
      }
    });
  }

  private normalizeToSlot(date: Date): Date {
    const d = new Date(date);
    d.setSeconds(0, 0);
    const minutes = d.getMinutes();
    const snapped = Math.floor(minutes / this.SLOT_MINUTES) * this.SLOT_MINUTES;
    d.setMinutes(snapped);
    return d;
  }

  onSubmit(): void {
    if (!this.newConsultation.professionalId || !this.newConsultation.date) {
      alert('Por favor selecciona un profesional y una fecha válida.');
      return;
    }

    this.isSubmitting = true;

    const picked = new Date(this.newConsultation.date);
    const normalized = this.normalizeToSlot(picked);

    // ✅ OJO: tu backend espera { professionalUuid, type, scheduledAt }
    const payload = {
      professionalUuid: this.newConsultation.professionalId,
      type: this.newConsultation.type,
      scheduledAt: normalized.toISOString(),
      reason: this.newConsultation.reason // si backend lo ignora, no pasa nada
    };

    this.consultationService.createConsultation(payload).subscribe({
      next: () => {
        this.isSubmitting = false;
        alert('¡Cita agendada correctamente!');
        this.consultationCreated.emit();
        this.resetForm();
      },
      error: (err) => {
        this.isSubmitting = false;
        console.error('Error:', err);
        alert('Error al agendar: ' + (err.error?.message || 'Error de comunicación con el servidor'));
      }
    });
  }

  private resetForm(): void {
    this.newConsultation = {
      professionalId: '',
      date: '',
      reason: '',
      type: ConsultationType.FITNESS,
      status: ConsultationStatus.SCHEDULED
    };
  }
}