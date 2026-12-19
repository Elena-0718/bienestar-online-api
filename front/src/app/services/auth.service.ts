import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { environment } from '../../environments/environment';
import { Observable, BehaviorSubject, tap, of } from 'rxjs';
import { Router } from '@angular/router';

interface AuthResponse {
  message?: string;
  token?: string;
  user?: any;
}

@Injectable({
  providedIn: 'root'
})
export class AuthService {
  getCurrentUserFromStorage(): void {
      throw new Error('Method not implemented.');
  }
  getCurrentUserSnapshot() {
      throw new Error('Method not implemented.');
  }
  getRoleFromToken() {
      throw new Error('Method not implemented.');
  }

  private apiUrl = environment.apiUrl;

  /**
   * 🔥 Estado reactivo del usuario
   */
  private currentUserSubject = new BehaviorSubject<any>(null);
  public currentUser$ = this.currentUserSubject.asObservable();

  constructor(
    private http: HttpClient,
    private router: Router
  ) {
    // 🔥 Si existe token al iniciar la app, sincronizamos con backend
    const token = this.getToken();
    if (token) {
      this.getMyProfile().subscribe();
    }
  }

  /**
   * 🔐 LOGIN
   */
  login(credentials: any): Observable<any> {
    return this.http.post<any>(`${this.apiUrl}/auth/login`, credentials).pipe(
      tap(res => {
        const data = res?.data ?? res;

        if (!data?.token) {
          throw new Error('No se recibió token');
        }

        // 🔥 Limpiar sesión anterior
        this.clearStorage();
        this.currentUserSubject.next(null);

        // 🔥 Guardar nuevo token
        this.setToken(data.token);

        // 🔥 Sincronizar perfil inmediatamente
        this.getMyProfile().subscribe();
      })
    );
  }

  /**
   * 🔄 SINCRONIZA CON BACKEND (FUENTE REAL)
   */
  getMyProfile(): Observable<any> {
    const token = this.getToken();

    if (!token) {
      this.currentUserSubject.next(null);
      return of(null);
    }

    return this.http.get(`${this.apiUrl}/users/my-profile`).pipe(
      tap((res: any) => {
        const userData = res?.data || res;
        if (userData) {
          this.setUser(userData);
        }
      })
    );
  }

  /**
   * 👀 Obtiene usuario actual
   */
  getCurrentUser(): Observable<any> {
    return this.getMyProfile();
  }

  /**
   * ⚡ Acceso inmediato
   */
  getCurrentUserValue(): any {
    return this.currentUserSubject.value;
  }

  /**
   * ✏️ Actualizar perfil
   */
  updateMyProfile(data: any): Observable<any> {
    return this.http.put(`${this.apiUrl}/users/update-my-profile`, data).pipe(
      tap((res: any) => {
        const updatedUser = res?.data || res;
        if (updatedUser) {
          this.setUser(updatedUser);
        }
      })
    );
  }

  /**
   * 📸 Subir foto
   */
  uploadProfileImage(formData: FormData): Observable<any> {
    return this.http.post(`${this.apiUrl}/users/upload`, formData);
  }

  /**
   * 📝 Registro
   */
  register(formData: FormData): Observable<any> {
    return this.http.post(`${this.apiUrl}/auth/sign-up`, formData);
  }

  forgotPassword(email: string): Observable<AuthResponse> {
    return this.http.post<AuthResponse>(`${this.apiUrl}/credentials/forgot-password`, { email });
  }

  resetPassword(token: string, newPassword: string): Observable<any> {
    return this.http.patch(`${this.apiUrl}/credentials/reset-password-token`, { token, newPassword });
  }

  /**
   * 💾 TOKEN
   */
  setToken(token: string): void {
    localStorage.setItem('token', token);
  }

  getToken(): string | null {
    return localStorage.getItem('token');
  }

  /**
   * 👤 USUARIO
   */
  setUser(user: any): void {
    let userData = user?.data || user;

    // Normalización
    if (!userData?.fullName && userData?.name) {
      userData.fullName = userData.name;
    }

    localStorage.setItem('user', JSON.stringify(userData));
    this.currentUserSubject.next(userData);
  }

  /**
   * 🚪 LOGOUT
   */
  logout(): void {
    this.clearStorage();
    this.currentUserSubject.next(null);
    this.router.navigate(['/login']);
  }

  private clearStorage(): void {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    sessionStorage.clear();
  }

  /**
   * 🔎 Estado sesión
   */
  isLoggedIn(): boolean {
    return !!this.getToken();
  }
}