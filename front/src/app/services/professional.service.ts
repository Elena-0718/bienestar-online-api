import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from 'src/environments/environment';
import { Patient } from '../models/patient.model';

@Injectable({
  providedIn: 'root'
})
export class ProfessionalService {
  // Ajustado para coincidir con @Controller('professionals') de tu NestJS
  private apiUrl = `${environment.apiUrl}/professionals`;
  
  // Endpoint para la gestión de pacientes asignados
  private usersUrl = `${environment.apiUrl}/users`;

  constructor(private http: HttpClient) {}

  /**
   * Obtiene los headers con el token actualizado
   */
  private getHeaders(): HttpHeaders {
    const token = localStorage.getItem('token');
    return new HttpHeaders({
      'Authorization': `Bearer ${token}`
    });
  }

  // ==========================================
  // GESTIÓN DE PACIENTES (NUEVOS MÉTODOS)
  // ==========================================

  /**
   * Obtiene la lista de pacientes filtrados por especialidad
   */
  getMyPatients(): Observable<Patient[]> {
    return this.http.get<Patient[]>(`${this.usersUrl}/my-patients`, {
      headers: this.getHeaders()
    });
  }

  /**
   * Obtiene el detalle de un paciente específico por UUID
   */
  getPatientDetail(uuid: string): Observable<any> {
    return this.http.get<any>(`${this.usersUrl}/find/${uuid}`, {
      headers: this.getHeaders()
    });
  }

  // ==========================================
  // PERFIL PROFESIONAL (MÉTODOS ORIGINALES)
  // ==========================================

  /**
   * El profesional solo actualiza su "Bio" y "Años de experiencia"
   * La foto suele ir por un endpoint de subida de archivos separado, 
   * pero aquí enviamos la URL si ya fue procesada.
   */
  updatePublicData(uuid: string, payload: { bio?: string, yearsOfExperience?: number, photoUrl?: string }): Observable<any> {
    return this.http.patch<any>(`${this.apiUrl}/${uuid}`, payload, { 
      headers: this.getHeaders() 
    });
  }

  /**
   * Si usas el endpoint de carga de archivos que definimos en el Controller:
   */
  uploadPhoto(file: File): Observable<any> {
    const formData = new FormData();
    formData.append('file', file);

    return this.http.post<any>(`${this.apiUrl}/upload-photo`, formData, {
      headers: this.getHeaders()
    });
  }
}