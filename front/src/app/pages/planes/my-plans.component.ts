import { Component, OnInit } from '@angular/core';
import { PlansService } from 'src/app/services/plans.service';
import { AuthService } from 'src/app/services/auth.service';
import { PlansCatalogService } from 'src/app/services/plans-catalog.service';
import { Router } from '@angular/router';
import { PaymentService } from 'src/app/services/payment.service';

import { lauraWeeklyPlan } from './nutrition-plans.data';
import { lauraWorkoutPlan } from './workout-plans.data';

@Component({
  selector: 'app-my-plans',
  templateUrl: './my-plans.component.html',
  styleUrls: ['./my-plans.component.scss']
})
export class MyPlansComponent implements OnInit {
  nutritionPlan: any = null;
  workoutPlan: any = null;
  availablePlans: any[] = []; 
  
  selectedDay: string = 'monday';
  days: string[] = ['monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday', 'sunday'];
  loading: boolean = true;
  userPlanType: string = 'FREE'; 
  currentUser: any = null;

  constructor(
    private plansService: PlansService,
    private authService: AuthService,
    private catalogService: PlansCatalogService,
    private paymentService: PaymentService,
    private router: Router
  ) {}

  ngOnInit(): void {
    this.initLoading();
  }

  private initLoading(): void {
    this.loading = true;
    this.authService.getCurrentUser().subscribe({
      next: (res: any) => {
        const user = res?.data || res;
        this.currentUser = user;
        this.userPlanType = user?.planType || 'FREE';
        
        if (this.userPlanType !== 'FREE') {
          this.fetchPlans();
        } else {
          this.loadCatalog();
        }
      },
      error: (err) => {
        console.error('Error en AuthService:', err);
        this.userPlanType = 'FREE';
        this.loadCatalog();
      }
    });
  }

  private loadCatalog(): void {
    this.catalogService.getPlans().subscribe({
      next: (plans) => {
        this.availablePlans = plans || [];
        this.loading = false;
      },
      error: (err) => {
        console.error('Error cargando catálogo:', err);
        this.loading = false;
      }
    });
  }

  private fetchPlans(): void {
    this.loading = true;
    
    // Carga paralela de planes si es BIENESTAR
    if (this.userPlanType === 'FITNESS' || this.userPlanType === 'BIENESTAR') {
      this.plansService.getMyWorkoutPlan().subscribe({
        next: (res: any) => {
          const data = res?.data || res;
          const rawPlan = Array.isArray(data) ? data[0] : data;
          this.workoutPlan = rawPlan?.weeklyRoutine || rawPlan || lauraWorkoutPlan;
          this.checkLoadingState();
        },
        error: () => {
          this.workoutPlan = lauraWorkoutPlan;
          this.checkLoadingState();
        }
      });
    }

    if (this.userPlanType === 'NUTRITION' || this.userPlanType === 'BIENESTAR') {
      this.plansService.getMyNutritionPlan().subscribe({
        next: (res: any) => {
          const data = res?.data || res;
          const rawPlan = Array.isArray(data) ? data[0] : data;
          this.nutritionPlan = rawPlan?.weeklyPlan || rawPlan || lauraWeeklyPlan;
          this.checkLoadingState();
        },
        error: () => {
          this.nutritionPlan = lauraWeeklyPlan;
          this.checkLoadingState();
        }
      });
    }
  }

  private checkLoadingState(): void {
    // Solo quitamos el loading cuando los planes necesarios estén listos
    if (this.userPlanType === 'BIENESTAR') {
      if (this.workoutPlan && this.nutritionPlan) this.loading = false;
    } else {
      this.loading = false;
    }
  }

  onBuyPlan(plan: any) { 
    const planUuid = plan?.uuid || plan?.id;
    const price = Number(plan?.price);

    if (!planUuid || isNaN(price)) return;

    this.loading = true;
    this.paymentService.checkout(planUuid, price).subscribe({
      next: (res: any) => {
        this.loading = false;
        const paymentUuid = res?.uuid || res?.data?.uuid || res?.id || res?.data?.id;
        if (paymentUuid) {
          this.router.navigate(['/payment-detail', paymentUuid]);
        }
      },
      error: (err) => {
        this.loading = false;
        console.error('❌ Error Pago:', err);
      }
    });
  }

  selectDay(day: string): void {
    this.selectedDay = day.toLowerCase();
  }
}