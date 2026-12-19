import { Component, OnInit, OnDestroy } from '@angular/core';
import { AuthService } from '../../services/auth.service';
import { Subscription } from 'rxjs';

@Component({
  selector: 'app-user-profile',
  templateUrl: './user-profile.component.html',
  styleUrls: ['./user-profile.component.scss']
})
export class UserProfileComponent implements OnInit, OnDestroy {

  public currentUser: any = {};
  public isEditing: boolean = false;
  public selectedFile: File | null = null;

  private userSub!: Subscription;

  constructor(private authService: AuthService) {}

  ngOnInit() {

    /**
     * 🔥 1️⃣ Primero pedimos perfil al backend
     */
    this.authService.getMyProfile().subscribe({
      error: (err) => console.error('❌ Error cargando perfil:', err)
    });

    /**
     * 🔥 2️⃣ Luego escuchamos cambios en memoria
     */
    this.userSub = this.authService.currentUser$.subscribe(user => {
      if (!user) return;

      this.currentUser = { ...user };

      if (!this.currentUser.fullName && this.currentUser.name) {
        this.currentUser.fullName = this.currentUser.name;
      }

      if (!this.currentUser.photoUrl) {
        this.currentUser.photoUrl = "assets/img/theme/default-avatar.png";
      }

      console.log('✅ Perfil actualizado:', this.currentUser.fullName);
    });
  }

  ngOnDestroy() {
    if (this.userSub) {
      this.userSub.unsubscribe();
      console.log('🚿 Suscripción liberada');
    }
  }

  toggleEdit() {
    this.isEditing = !this.isEditing;

    if (!this.isEditing) {
      this.selectedFile = null;
      this.authService.getMyProfile().subscribe();
    }
  }

  onFileSelected(event: any) {
    const file: File = event.target.files[0];

    if (file) {
      this.selectedFile = file;

      const reader = new FileReader();
      reader.onload = (e: any) => {
        this.currentUser.photoUrl = e.target.result;
      };
      reader.readAsDataURL(file);
    }
  }

  saveProfile() {

    if (this.selectedFile) {

      const formData = new FormData();
      formData.append('file', this.selectedFile);

      this.authService.uploadProfileImage(formData).subscribe({
        next: (res: any) => {
          this.currentUser.photoUrl = res.url || res.data?.url;
          this.updateProfileData();
        },
        error: (err) => {
          console.error('❌ Error en subida de imagen:', err);
          this.updateProfileData();
        }
      });

    } else {
      this.updateProfileData();
    }
  }

  updateProfileData() {

    const body = {
      fullName: this.currentUser.fullName || this.currentUser.name,
      phone: this.currentUser.phone?.toString() || '',
      address: this.currentUser.address || '',
      objective: this.currentUser.objective || 'HEALTH',
      weight: Number(this.currentUser.weight) || 0,
      height: Number(this.currentUser.height) || 0,
      observations: this.currentUser.observations || '',
      photoUrl: this.currentUser.photoUrl
    };

    this.authService.updateMyProfile(body).subscribe({
      next: () => {
        this.isEditing = false;
        this.selectedFile = null;
        alert('✅ ¡Perfil actualizado correctamente!');
        this.authService.getMyProfile().subscribe();
      },
      error: (err) => {
        console.error('❌ Error al actualizar datos:', err);
        alert('Error: ' + (err.error?.message || 'Error en el servidor'));
      }
    });
  }
}