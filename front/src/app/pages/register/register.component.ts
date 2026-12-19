import { Component } from '@angular/core';
import { AuthService } from 'src/app/services/auth.service';
import { Router } from '@angular/router';
import { Sex, Objective } from 'src/app/models/enums';

@Component({
  selector: 'app-register',
  templateUrl: './register.component.html'
})
export class RegisterComponent {
  sexOptions = Object.values(Sex);
  objectiveOptions = Object.values(Objective);

  selectedFile: File | null = null;

  // ✅ NUEVO: Control para aceptación de tratamiento de datos
  acceptDataPolicy: boolean = false;

  registerData = {
    createCredentialDto: {
      email: '',
      password: '',
      confirmPassword: ''
    },
    createUserDto: {
      fullName: '',
      document: '',
      birthDate: '',
      sex: Sex.FEMALE,
      phone: '',
      email: '',
      address: '',
      objective: Objective.MAINTENANCE,
      weight: 0,
      height: 0,
      observations: '',
      photoUrl: ''
    }
  };

  constructor(private authService: AuthService, private router: Router) {}

  onFileSelected(event: any) {
    if (event.target.files.length > 0) {
      this.selectedFile = event.target.files[0];
    }
  }

  onRegister() {
    // ✅ NUEVO: Validar aceptación antes de registrar
    if (!this.acceptDataPolicy) {
      alert('Debes aceptar el tratamiento de datos para continuar.');
      return;
    }

    if (this.registerData.createCredentialDto.password !== this.registerData.createCredentialDto.confirmPassword) {
      alert('Las contraseñas no coinciden.');
      return;
    }

    // Sincronización del email
    this.registerData.createUserDto.email = this.registerData.createCredentialDto.email;

    const formData = new FormData();

    if (this.selectedFile) {
      formData.append('file', this.selectedFile);
    }

    formData.append('data', JSON.stringify(this.registerData));

    this.authService.register(formData).subscribe({
      next: (res) => {
        alert('¡Registro exitoso! Ya puedes iniciar sesión.');
        this.router.navigate(['/login']);
      },
      error: (err) => {
        console.error('Detalle del error:', err);
        if (err.status === 409) {
          alert('¡Conflicto! El correo o el documento ya están registrados.');
        } else if (err.status === 400) {
          alert('Error de validación: Revisa los campos y asegúrate de llenar la dirección.');
        } else {
          alert('Error en el servidor (Error ' + err.status + '). Revisa la consola de NestJS.');
        }
      }
    });
  }
}