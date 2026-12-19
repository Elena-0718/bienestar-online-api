import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { AuthService } from 'src/app/services/auth.service';

@Component({
  selector: 'app-reset-password',
  templateUrl: './reset-password.component.html'
})
export class ResetPasswordComponent implements OnInit {
  token: string = '';
  newPassword: string = '';
  confirmPassword: string = '';

  constructor(
    private route: ActivatedRoute,
    private authService: AuthService,
    private router: Router
  ) {}

  ngOnInit() {
    // Captura el token de la URL: localhost:4200/#/reset-password?token=XYZ
    this.token = this.route.snapshot.queryParamMap.get('token');
    
    if (!this.token) {
      alert('Token no encontrado. Por favor, usa el enlace enviado a tu correo.');
      this.router.navigate(['/login']);
    }
  }

  onResetPassword() {
    if (this.newPassword !== this.confirmPassword) {
      alert('Las contraseñas no coinciden.');
      return;
    }

    this.authService.resetPassword(this.token, this.newPassword).subscribe({
      next: () => {
        alert('Contraseña actualizada con éxito. Ya puedes iniciar sesión.');
        this.router.navigate(['/login']);
      },
      error: (err) => {
        console.error(err);
        alert('Error al restablecer: el enlace podría ser inválido o haber expirado.');
      }
    });
  }
}