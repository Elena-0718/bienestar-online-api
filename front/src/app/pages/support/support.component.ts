import { Component, OnInit } from '@angular/core';

@Component({
  selector: 'app-support',
  templateUrl: './support.component.html',
  styleUrls: ['./support.component.scss'],
})
export class SupportComponent implements OnInit {
  // ✅ Datos de contacto (fácil de cambiar luego)
  public adminName = 'Norida Elena Rueda Peña';
  public adminRole = 'Administradora';
  public adminSubtitle = 'Gestión y Control Bienestar';

  public whatsappNumber = '573186844954'; // formato internacional sin + ni espacios
  public whatsappLabel = '318 684 4954';  // bonito para mostrar

  public email = 'noridarueda37@gmail.com';

  ngOnInit(): void {
    window.scrollTo(0, 0);
  }

  // Links útiles (por si luego quieres usarlos en botones)
  get whatsappUrl(): string {
    return `https://wa.me/${this.whatsappNumber}`;
  }

  get mailtoUrl(): string {
    return `mailto:${this.email}`;
  }
}