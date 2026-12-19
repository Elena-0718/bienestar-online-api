import { Component, OnDestroy, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Subscription } from 'rxjs';
import { EvolutionService } from 'src/app/services/evolution.service';

@Component({
  selector: 'app-patient-evolution-page',
  templateUrl: './patient-evolution-page.component.html',
  styleUrls: ['./patient-evolution-page.component.scss']
})
export class PatientEvolutionPageComponent implements OnInit, OnDestroy {
  userUuid!: string;

  loading = true;
  saving = false;

  history: any[] = [];
  lastRecord: any | null = null;

  form!: FormGroup;
  private subs = new Subscription();

  // ✅ Toast (tu HTML ya lo usa)
  showToast = false;
  toastIsError = false;
  toastMessage = '';

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private fb: FormBuilder,
    private evolutionService: EvolutionService
  ) {}

  ngOnInit(): void {
    this.userUuid = this.route.snapshot.paramMap.get('uuid') as string;
    this.initForm();
    this.loadHistory();
  }

  ngOnDestroy(): void {
    this.subs.unsubscribe();
  }

  private initForm(): void {
    this.form = this.fb.group({
      weightKg: [null, [Validators.required, Validators.min(1)]],
      bodyFatPercentage: [null, [Validators.required, Validators.min(0)]],
      energyLevel: ['ALTA', Validators.required],
      professionalNotes: ['', [Validators.required, Validators.minLength(5)]],
    });
  }

  private openToast(message: string, isError = false): void {
    this.toastMessage = message;
    this.toastIsError = isError;
    this.showToast = true;

    // Autocierre extra por si autohide no dispara por estilos
    setTimeout(() => (this.showToast = false), 3200);
  }

  loadHistory(): void {
    this.loading = true;

    const sub = this.evolutionService.getHistory(this.userUuid).subscribe({
      next: (res: any) => {
        // ✅ FIX: normalizar respuesta (evita "n is not iterable")
        const data = res?.data ?? res;
        const list = Array.isArray(data)
          ? data
          : (Array.isArray(data?.history) ? data.history : []);

        // Orden asc por fecha
        this.history = [...list].sort((a: any, b: any) => {
          const da = new Date(a.recordDate || a.created_at || a.createdAt).getTime();
          const db = new Date(b.recordDate || b.created_at || b.createdAt).getTime();
          return da - db;
        });

        this.lastRecord = this.history.length ? this.history[this.history.length - 1] : null;

        // Precarga sugerida (opcional)
        if (this.lastRecord) {
          this.form.patchValue({
            weightKg: this.lastRecord.weightKg ?? null,
            bodyFatPercentage: this.lastRecord.bodyFatPercentage ?? null,
            energyLevel: this.lastRecord.energyLevel ?? 'ALTA',
            professionalNotes: '',
          });
        }

        this.loading = false;
      },
      error: (err) => {
        console.error('Error cargando historial:', err);
        this.loading = false;
        this.openToast('No se pudo cargar el historial del paciente.', true);
      }
    });

    this.subs.add(sub);
  }

  save(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    this.saving = true;

    const payload = {
      weightKg: Number(this.form.value.weightKg),
      bodyFatPercentage: Number(this.form.value.bodyFatPercentage),
      energyLevel: this.form.value.energyLevel,
      professionalNotes: this.form.value.professionalNotes,
      recordDate: new Date().toISOString().split('T')[0],
    };

    const sub = this.evolutionService.createRecord(this.userUuid, payload).subscribe({
      next: () => {
        this.saving = false;

        // ✅ feedback visual
        this.openToast('Evolución guardada exitosamente ✅');

        // limpiar notas, mantener peso/grasa precargados si quieres
        this.form.patchValue({ professionalNotes: '' });

        // recargar tabla y KPIs
        this.loadHistory();
      },
      error: (err) => {
        console.error('Error guardando evolución:', err);
        this.saving = false;

        // ✅ si es 403/401 lo avisamos claro
        if (err?.status === 401 || err?.status === 403) {
          this.openToast('No autorizado. Revisa tu sesión / token y permisos.', true);
        } else {
          this.openToast('Ocurrió un error al guardar la evolución.', true);
        }
      }
    });

    this.subs.add(sub);
  }

  back(): void {
    // ✅ tu ruta real en ProfessionalLayoutRoutes es "my-patients"
    this.router.navigate(['/professional/my-patients']);
  }

  get f() {
    return this.form.controls;
  }
}