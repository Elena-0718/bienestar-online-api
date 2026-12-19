import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';

@Injectable({
  providedIn: 'root'
})
export class PlansService {
  private API_URL = environment.apiUrl;

  constructor(private http: HttpClient) {}

  // 🔥 WORKOUTS: Coincide con WorkoutController
  getMyWorkoutPlan(): Observable<any> {
    return this.http.get(`${this.API_URL}/workouts/my-workouts`);
  }

  // 🔥 NUTRITION: Corregido para coincidir con NutritionController (@Get('my-nutrition'))
  getMyNutritionPlan(): Observable<any> {
    return this.http.get(`${this.API_URL}/nutrition-plans/my-nutrition`);
  }
  
  // Endpoint para buscar por ID (Ajustado a la ruta 'nutrition-plans')
  getNutritionPlanByUser(userId: string): Observable<any> {
    return this.http.get(`${this.API_URL}/nutrition-plans/user/${userId}`);
  }

  // Endpoint para buscar por ID (Workout)
  getWorkoutPlanByUser(userId: string): Observable<any> {
    return this.http.get(`${this.API_URL}/workouts/user/${userId}`);
  }
}