import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';

@Injectable({ providedIn: 'root' })
export class ProfessionalPlansService {
  private API_URL = environment.apiUrl;

  constructor(private http: HttpClient) {}

  // =========================
  // NUTRITION (PROFESSIONAL)
  // =========================
  getNutritionPlansByUser(userUuid: string): Observable<any> {
    return this.http.get(`${this.API_URL}/nutrition-plans/user/${userUuid}`);
  }

  createNutritionPlan(professionalId: string, payload: any): Observable<any> {
    return this.http.post(`${this.API_URL}/nutrition-plans/${professionalId}`, payload);
  }

  updateNutritionPlan(planUuid: string, payload: any): Observable<any> {
    return this.http.patch(`${this.API_URL}/nutrition-plans/${planUuid}`, payload);
  }

  // =========================
  // WORKOUT (PROFESSIONAL)
  // =========================
  getWorkoutPlansByUser(userUuid: string): Observable<any> {
    return this.http.get(`${this.API_URL}/workouts/user/${userUuid}`);
  }

  createWorkoutPlan(professionalId: string, payload: any): Observable<any> {
    return this.http.post(`${this.API_URL}/workouts/${professionalId}`, payload);
  }

  updateWorkoutPlan(planUuid: string, payload: any): Observable<any> {
    return this.http.patch(`${this.API_URL}/workouts/${planUuid}`, payload);
  }
}