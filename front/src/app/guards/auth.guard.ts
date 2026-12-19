import { Injectable } from '@angular/core';
import { CanActivate, Router } from '@angular/router';
import { AuthService } from '../services/auth.service'; // Asegura la ruta correcta

@Injectable({
  providedIn: 'root'
})
export class AuthGuard implements CanActivate {

  constructor(private authService: AuthService, private router: Router) {}

  canActivate(): boolean {
    if (this.authService.isLoggedIn()) {
      // ✅ Si está logueado, permite el paso
      return true;
    } else {
      // ❌ Si no está logueado, lo manda al login
      this.router.navigate(['/login']);
      return false;
    }
  }
}
