import { Component, OnDestroy, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Subscription } from 'rxjs';

import { ProfessionalPlansService } from 'src/app/services/professional-plans.service';
import { AuthService } from 'src/app/services/auth.service';

type PlanKind = 'NUTRITION' | 'WORKOUT';
type Mode = 'CREATE' | 'UPDATE_LAST';

@Component({
  selector: 'app-patient-plans-page',
  templateUrl: './patient-plans-page.component.html',
  styleUrls: ['./patient-plans-page.component.scss']
})
export class PatientPlansPageComponent implements OnInit, OnDestroy {
  userUuid!: string;

  // profesional logueado
  professionalId!: string;

  // UI
  loading = true;
  saving = false;

  activeTab: PlanKind = 'NUTRITION';
  mode: Mode = 'CREATE';

  days: string[] = ['monday','tuesday','wednesday','thursday','friday','saturday','sunday'];
  selectedDay: string = 'monday';

  // data
  nutritionHistory: any[] = [];
  workoutHistory: any[] = [];

  lastNutrition: any | null = null;
  lastWorkout: any | null = null;

  // esto es lo que pintas arriba (último menú / última rutina)
  currentNutritionWeeklyPlan: any | null = null; // objeto { monday: { breakfast:[] ... } }
  currentWorkoutWeeklyRoutine: any | null = null; // objeto { monday: { focus, exercises:[] } }

  form!: FormGroup;

  // Toast
  showToast = false;
  toastIsError = false;
  toastMessage = '';

  private subs = new Subscription();

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private fb: FormBuilder,
    private plansService: ProfessionalPlansService,
    private authService: AuthService
  ) {}

  ngOnInit(): void {
    this.userUuid = this.route.snapshot.paramMap.get('uuid') as string;
    this.initForm();
    this.resolveProfessional();
  }

  ngOnDestroy(): void {
    this.subs.unsubscribe();
  }

  private initForm(): void {
    this.form = this.fb.group({
      objective: [''],
      notes: [''],
      planJson: ['', [Validators.required, Validators.minLength(2)]], // aquí va weeklyPlan o weeklyRoutine (JSON)
    });
  }

  private resolveProfessional(): void {
    this.loading = true;

    const sub = this.authService.getCurrentUser().subscribe({
      next: (res: any) => {
        const user = res?.data ?? res;
        // Ajuste defensivo: tu backend puede exponer uuid directo o user_uuid
        this.professionalId = user?.uuid || user?.user_uuid || user?.userUuid;

        if (!this.professionalId) {
          this.toast(true, 'No se pudo obtener el UUID del profesional logueado.');
          this.loading = false;
          return;
        }

        this.loadAll();
      },
      error: () => {
        this.toast(true, 'Error obteniendo perfil del profesional (token expirado o sesión inválida).');
        this.loading = false;
      }
    });

    this.subs.add(sub);
  }

  loadAll(): void {
    this.loading = true;
    this.loadNutritionHistory();
    this.loadWorkoutHistory();
  }

  // -------------------------
  // LOAD HISTORIES
  // -------------------------
  loadNutritionHistory(): void {
    const sub = this.plansService.getNutritionPlansByUser(this.userUuid).subscribe({
      next: (res: any) => {
        const list = this.normalizeList(res);

        this.nutritionHistory = list;
        this.lastNutrition = this.nutritionHistory.length ? this.nutritionHistory[0] : null;

        // IMPORTANTÍSIMO: weeklyPlan puede venir como string JSON
        this.currentNutritionWeeklyPlan = this.safeJson(this.lastNutrition?.weeklyPlan) ?? null;

        // si estás en tab nutrición, refrescamos editor si corresponde
        if (this.activeTab === 'NUTRITION' && this.mode === 'UPDATE_LAST') {
          this.loadLastToEditor();
        }

        this.finishLoading();
      },
      error: () => {
        this.nutritionHistory = [];
        this.lastNutrition = null;
        this.currentNutritionWeeklyPlan = null;
        this.finishLoading();
      }
    });

    this.subs.add(sub);
  }

  loadWorkoutHistory(): void {
    const sub = this.plansService.getWorkoutPlansByUser(this.userUuid).subscribe({
      next: (res: any) => {
        const list = this.normalizeList(res);

        this.workoutHistory = list;
        this.lastWorkout = this.workoutHistory.length ? this.workoutHistory[0] : null;

        this.currentWorkoutWeeklyRoutine = this.safeJson(this.lastWorkout?.weeklyRoutine) ?? null;

        if (this.activeTab === 'WORKOUT' && this.mode === 'UPDATE_LAST') {
          this.loadLastToEditor();
        }

        this.finishLoading();
      },
      error: () => {
        this.workoutHistory = [];
        this.lastWorkout = null;
        this.currentWorkoutWeeklyRoutine = null;
        this.finishLoading();
      }
    });

    this.subs.add(sub);
  }

  private finishLoading(): void {
    // si ya cargó al menos una vez, apaga loading
    this.loading = false;
  }

  private normalizeList(res: any): any[] {
    const data = res?.data ?? res;
    if (!data) return [];
    if (Array.isArray(data)) return data;
    // por si viene objeto único
    return [data];
  }

  private safeJson(value: any): any | null {
    if (!value) return null;
    if (typeof value === 'object') return value;
    if (typeof value === 'string') {
      try {
        return JSON.parse(value);
      } catch {
        return null;
      }
    }
    return null;
  }

  // -------------------------
  // UI ACTIONS
  // -------------------------
  setTab(tab: PlanKind): void {
    this.activeTab = tab;
    // opcional: al cambiar tab, cambia modo a CREATE para evitar confusión
    // this.mode = 'CREATE';
  }

  selectDay(day: string): void {
    this.selectedDay = day.toLowerCase();
  }

  setMode(mode: Mode): void {
    this.mode = mode;
    if (mode === 'UPDATE_LAST') {
      this.loadLastToEditor();
    } else {
      this.form.patchValue({ objective: '', notes: '', planJson: '' });
    }
  }

  loadLastToEditor(): void {
    if (this.activeTab === 'NUTRITION') {
      if (!this.lastNutrition) {
        this.toast(true, 'No hay planes nutricionales previos para cargar.');
        return;
      }

      const weekly = this.safeJson(this.lastNutrition.weeklyPlan);
      this.form.patchValue({
        objective: this.lastNutrition.objective ?? '',
        notes: this.lastNutrition.notes ?? '',
        planJson: weekly ? JSON.stringify(weekly, null, 2) : ''
      });
      return;
    }

    // WORKOUT
    if (!this.lastWorkout) {
      this.toast(true, 'No hay planes de entrenamiento previos para cargar.');
      return;
    }

    const weekly = this.safeJson(this.lastWorkout.weeklyRoutine);
    this.form.patchValue({
      objective: this.lastWorkout.objective ?? '',
      notes: this.lastWorkout.notes ?? '',
      planJson: weekly ? JSON.stringify(weekly, null, 2) : ''
    });
  }

  pasteExample(): void {
    if (this.activeTab === 'NUTRITION') {
      const example = this.getNutritionExampleWeeklyPlan();
      this.form.patchValue({
        objective: 'Mejorar condición física y hábitos',
        notes: 'Menú balanceado orientado a salud general',
        planJson: JSON.stringify(example, null, 2)
      });
      return;
    }

    const example = this.getWorkoutExampleWeeklyRoutine();
    this.form.patchValue({
      objective: 'Aumentar fuerza y resistencia',
      notes: 'Rutina progresiva para 3 días + movilidad',
      planJson: JSON.stringify(example, null, 2)
    });
  }

  // -------------------------
  // SAVE
  // -------------------------
  save(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      this.toast(true, 'El JSON es obligatorio y debe ser válido.');
      return;
    }

    // validar JSON
    let parsed: any;
    try {
      parsed = JSON.parse(this.form.value.planJson);
    } catch {
      this.toast(true, 'JSON inválido. Revisa comas, llaves y comillas.');
      return;
    }

    this.saving = true;

    if (this.activeTab === 'NUTRITION') {
      this.saveNutrition(parsed);
    } else {
      this.saveWorkout(parsed);
    }
  }

  private saveNutrition(weeklyPlanObj: any): void {
    const payload = {
      userUuid: this.userUuid,             // si tu backend lo requiere
      subscriptionUuid: undefined,         // si tu backend lo infiere, no pasa nada
      objective: this.form.value.objective,
      notes: this.form.value.notes,
      weeklyPlan: weeklyPlanObj
    };

    // CREATE vs UPDATE_LAST
    if (this.mode === 'UPDATE_LAST' && this.lastNutrition?.uuid) {
      const sub = this.plansService.updateNutritionPlan(this.lastNutrition.uuid, payload).subscribe({
        next: () => {
          this.saving = false;
          this.toast(false, 'Plan nutricional actualizado correctamente.');
          this.loadNutritionHistory();
        },
        error: () => {
          this.saving = false;
          this.toast(true, 'Error actualizando plan nutricional.');
        }
      });
      this.subs.add(sub);
      return;
    }

    const sub = this.plansService.createNutritionPlan(this.professionalId, payload).subscribe({
      next: () => {
        this.saving = false;
        this.toast(false, 'Plan nutricional creado correctamente.');
        this.loadNutritionHistory();
      },
      error: () => {
        this.saving = false;
        this.toast(true, 'Error creando plan nutricional.');
      }
    });

    this.subs.add(sub);
  }

  private saveWorkout(weeklyRoutineObj: any): void {
    const payload = {
      userUuid: this.userUuid,
      objective: this.form.value.objective,
      notes: this.form.value.notes,
      weeklyRoutine: weeklyRoutineObj
    };

    if (this.mode === 'UPDATE_LAST' && this.lastWorkout?.uuid) {
      const sub = this.plansService.updateWorkoutPlan(this.lastWorkout.uuid, payload).subscribe({
        next: () => {
          this.saving = false;
          this.toast(false, 'Plan de entrenamiento actualizado correctamente.');
          this.loadWorkoutHistory();
        },
        error: () => {
          this.saving = false;
          this.toast(true, 'Error actualizando plan de entrenamiento.');
        }
      });
      this.subs.add(sub);
      return;
    }

    const sub = this.plansService.createWorkoutPlan(this.professionalId, payload).subscribe({
      next: () => {
        this.saving = false;
        this.toast(false, 'Plan de entrenamiento creado correctamente.');
        this.loadWorkoutHistory();
      },
      error: () => {
        this.saving = false;
        this.toast(true, 'Error creando plan de entrenamiento.');
      }
    });

    this.subs.add(sub);
  }

  // -------------------------
  // TOAST
  // -------------------------
  private toast(isError: boolean, message: string): void {
    this.toastIsError = isError;
    this.toastMessage = message;
    this.showToast = true;

    // autohide manual por si ngb-toast no se oculta por alguna config
    setTimeout(() => (this.showToast = false), 3200);
  }

  // -------------------------
  // NAV
  // -------------------------
  back(): void {
    // ajusta a tu ruta real
    this.router.navigate(['/professional/my-patients']);
  }

  // -------------------------
  // JSON EXAMPLES
  // -------------------------
  private getNutritionExampleWeeklyPlan(): any {
    return {
      monday: {
        breakfast: [{ name: 'Avena con banano', calories: 320, portions: '1 bowl' }],
        lunch: [{ name: 'Pollo a la plancha + ensalada', calories: 520, portions: '1 plato' }],
        dinner: [{ name: 'Sopa de verduras', calories: 220, portions: '1 tazón' }],
        snacks: [{ name: 'Yogur natural', calories: 120, portions: '1 vaso' }]
      },
      tuesday: {
        breakfast: [{ name: 'Huevos revueltos + pan integral', calories: 350, portions: '1 plato' }],
        lunch: [{ name: 'Pescado al horno + arroz', calories: 560, portions: '1 plato' }],
        dinner: [{ name: 'Ensalada con atún', calories: 280, portions: '1 plato' }],
        snacks: [{ name: 'Frutos secos', calories: 150, portions: '1 puñado' }]
      }
      // completa wed..sun igual
    };
  }

  private getWorkoutExampleWeeklyRoutine(): any {
    return {
      monday: {
        focus: 'Cardio suave',
        exercises: [
          { name: 'Caminata rápida', sets: 1, time: '25 min', rest: '—' }
        ]
      },
      wednesday: {
        focus: 'Tonificación cuerpo completo',
        exercises: [
          { name: 'Sentadillas', sets: 3, reps: 12, rest: '60s' },
          { name: 'Flexiones apoyadas', sets: 3, reps: 8, rest: '60s' }
        ]
      },
      friday: {
        focus: 'Movilidad y core',
        exercises: [
          { name: 'Plancha', sets: 3, time: '20s', rest: '45s' },
          { name: 'Estiramientos guiados', sets: 1, time: '10 min', rest: '—' }
        ]
      }
    };
  }

  get f() {
    return this.form.controls;
  }
}