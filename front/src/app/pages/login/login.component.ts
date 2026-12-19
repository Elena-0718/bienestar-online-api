import { Component, OnInit } from '@angular/core';
import { AuthService } from '../../services/auth.service';
import { Router } from '@angular/router';

@Component({
  selector: 'app-login',
  templateUrl: './login.component.html'
})
export class LoginComponent implements OnInit {

  loginData = {
    email: '',
    password: ''
  };

  loading = false;

  constructor(
    private authService: AuthService,
    private router: Router
  ) {}

  ngOnInit() {
    // Si ya está logueado, redirigimos de inmediato
    if (this.authService.isLoggedIn()) {
      this.redirectByRole();
    }
  }

  onLogin() {
    console.log('Botón presionado');

    if (!this.loginData.email || !this.loginData.password) {
      alert('Por favor completa todos los campos');
      return;
    }

    this.loading = true;

    this.authService.login(this.loginData).subscribe({
      next: () => {
        console.log('✅ Login exitoso');
        // No llamamos a redirectByRole() directamente si el login no actualiza el perfil primero
        this.redirectByRole();
      },
      error: (err) => {
        this.loading = false;
        console.error(err);
        alert('Correo o contraseña incorrectos');
      }
    });
  }

  private redirectByRole() {
    this.authService.getMyProfile().subscribe({
      next: (response: any) => {
        // Extraemos los datos según la estructura de tu API
        const user = response.data || response;
        const role = user.role || user.credential?.role;

        console.log('Rol detectado:', role);

        if (role === 'ADMIN') {
          this.router.navigate(['/admin/users']);
        } 
        else if (role === 'PROFESSIONAL') {
          console.log('Navegando a ruta profesional...');
          // ✅ Asegúrate de que esta ruta coincida exactamente con tu AppRoutingModule
          this.router.navigate(['/professional/professional-dashboard']);
        } 
        else {
          console.log('Navegando a ruta de usuario...');
          this.router.navigate(['/user-profile']);
        }

        this.loading = false;
      },
      error: (err) => {
        console.error('Error al obtener perfil:', err);
        this.loading = false;
        // Si hay error de perfil, limpiamos sesión para evitar bucles
        this.authService.logout();
        this.router.navigate(['/login']);
      }
    });
  }
}