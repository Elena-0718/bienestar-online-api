import { Component, OnInit } from '@angular/core';
import { AuthService } from '../../services/auth.service';
import { ProfessionalService } from '../../services/professional.service'; // Asegúrate de que la ruta sea correcta

@Component({
  selector: 'app-professional-profile',
  templateUrl: './professional-profile.component.html'
})
export class ProfessionalProfileComponent implements OnInit {

  // Objeto unificado para la vista con valores iniciales limpios
  professional: any = {
    uuid: '',
    fullName: '',
    email: '',
    phone: '',
    city: '',
    photo: 'assets/img/theme/default-avatar.png',
    title: 'Cargando...',
    license: 'Cargando...',
    experience: 0,
    type: '',
    bio: ''
  };
  
  loading: boolean = true;
  isSaving: boolean = false; // Estado para el botón de guardar
  
  // Campos que solo el Admin puede tocar en DB (referencia para la lógica de la UI)
  readonly adminFields = ['title', 'license', 'type'];

  constructor(
    private authService: AuthService,
    private professionalService: ProfessionalService // Inyectamos el nuevo servicio
  ) {}

  ngOnInit(): void {
    this.loadFullProfile();
  }

  loadFullProfile() {
    this.loading = true;
    this.authService.getMyProfile().subscribe({
      next: (res: any) => {
        const userData = res.data || res;
        
        console.log('📦 Datos recibidos del servidor:', userData);

        // Mapeo exhaustivo basado en la entidad User y su relación professionalProfile
        this.professional = {
          fullName: userData.fullName || 'Sin nombre',
          email: userData.email || 'Sin email',
          phone: userData.phone || 'Sin teléfono',
          address: userData.address || 'Sin dirección',
          city: userData.address || 'Sin ciudad', 
          photo: userData.photoUrl || 'assets/img/theme/default-avatar.png',
          
          // Datos del Perfil Profesional (Relación OneToOne)
          uuid: userData.professionalProfile?.uuid || '',
          type: userData.professionalProfile?.type || 'No especificado',
          title: userData.professionalProfile?.professionalTitle || 'Título no registrado',
          license: userData.professionalProfile?.licenseNumber || 'Licencia no registrada',
          experience: userData.professionalProfile?.yearsOfExperience || 0,
          bio: userData.professionalProfile?.bio || '',
          isApproved: userData.professionalProfile?.isApproved || false,
          isActive: userData.professionalProfile?.isActive || true
        };

        this.loading = false;
        console.log('✅ Perfil profesional mapeado:', this.professional);
      },
      error: (err) => {
        console.error('❌ Error al obtener el perfil:', err);
        this.loading = false;
      }
    });
  }

  /**
   * Guarda los cambios de la Bio y Experiencia usando el ProfessionalService
   */
  saveProfileChanges() {
    if (!this.professional.uuid) {
      console.warn('⚠️ No se puede actualizar: UUID de perfil profesional no encontrado.');
      return;
    }

    this.isSaving = true;
    const payload = {
      bio: this.professional.bio,
      yearsOfExperience: this.professional.experience,
      photoUrl: this.professional.photo // Enviamos la foto actual o la nueva
    };

    this.professionalService.updatePublicData(this.professional.uuid, payload).subscribe({
      next: (res) => {
        console.log('✅ Perfil actualizado correctamente:', res);
        this.isSaving = false;
        // Aquí podrías disparar una notificación de éxito
      },
      error: (err) => {
        console.error('❌ Error al actualizar el perfil:', err);
        this.isSaving = false;
        alert('Hubo un error al guardar los cambios.');
      }
    });
  }
}