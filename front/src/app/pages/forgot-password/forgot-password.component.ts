import { Component, OnInit } from '@angular/core';
import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-forgot-password',
  templateUrl: './forgot-password.component.html',
  styleUrls: ['./forgot-password.component.scss']
})
export class ForgotPasswordComponent implements OnInit {
  email: string = '';
  loading: boolean = false;

  constructor(private authService: AuthService) { }

  ngOnInit(): void { }

  onSendEmail() {
    if (!this.email) {
      alert('Por favor, ingresa tu correo.');
      return;
    }

    this.loading = true;
    this.authService.forgotPassword(this.email).subscribe({
      next: (res) => {
        alert(res.message); // El mensaje que configuramos en tu Back
        this.loading = false;
      },
      error: (err) => {
        alert('Error al procesar la solicitud. Verifica el correo.');
        this.loading = false;
      }
    });
  }
}