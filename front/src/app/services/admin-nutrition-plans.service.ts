import { HttpClient } from "@angular/common/http";
import { Injectable } from "@angular/core";
import { environment } from "src/environments/environment";

@Injectable({ providedIn: 'root' })
export class NutritionPlansService {

  private readonly API = `${environment.apiUrl}/nutrition-plans`;

  constructor(private http: HttpClient) {}

  getByUser(userUuid: string) {
    return this.http.get(`${this.API}/user/${userUuid}`);
  }

  getByUuid(uuid: string) {
    return this.http.get(`${this.API}/${uuid}`);
  }

  create(professionalId: string, dto: any) {
    return this.http.post(`${this.API}/${professionalId}`, dto);
  }

  update(uuid: string, dto: any) {
    return this.http.patch(`${this.API}/${uuid}`, dto);
  }

  deactivate(uuid: string) {
    return this.http.delete(`${this.API}/${uuid}`);
  }
}