import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from 'src/environments/environment';

@Injectable({ providedIn: 'root' })
export class PatientPlansService {
  private readonly API = environment.apiUrl;

  constructor(private http: HttpClient) {}

  // -----------------------------
  // NUTRITION
  // -----------------------------
  getNutritionPlansByUser(userUuid: string): Observable<any> {
    return this.http.get(`${this.API}/nutrition-plans/user/${userUuid}`);
  }

  getNutritionPlanById(uuid: string): Observable<any> {
    return this.http.get(`${this.API}/nutrition-plans/${uuid}`);
  }

  createNutritionPlan(professionalId: string, payload: any): Observable<any> {
    return this.http.post(`${this.API}/nutrition-plans/${professionalId}`, payload);
  }

  updateNutritionPlan(planUuid: string, payload: any): Observable<any> {
    return this.http.patch(`${this.API}/nutrition-plans/${planUuid}`, payload);
  }

  disableNutritionPlan(planUuid: string): Observable<any> {
    return this.http.delete(`${this.API}/nutrition-plans/${planUuid}`);
  }

  // -----------------------------
  // WORKOUTS
  // -----------------------------
  getWorkoutPlansByUser(userUuid: string): Observable<any> {
    return this.http.get(`${this.API}/workouts/user/${userUuid}`);
  }

  getWorkoutPlanById(uuid: string): Observable<any> {
    return this.http.get(`${this.API}/workouts/${uuid}`);
  }

  createWorkoutPlan(professionalId: string, payload: any): Observable<any> {
    return this.http.post(`${this.API}/workouts/${professionalId}`, payload);
  }

  updateWorkoutPlan(planUuid: string, payload: any): Observable<any> {
    return this.http.patch(`${this.API}/workouts/${planUuid}`, payload);
  }

  disableWorkoutPlan(planUuid: string): Observable<any> {
    return this.http.delete(`${this.API}/workouts/${planUuid}`);
  }
}